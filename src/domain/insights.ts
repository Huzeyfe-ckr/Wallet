import { spentByCategory, sumAmounts, type Amounts } from './budget'
import type { Category } from './categories'
import { addDays, addMonths, countDays, firstDay, formatMonth, lastDay, monthOf, weekdayOf } from './dates'
import { convert, valueIn } from './money'
import { monthOutlook } from './outlook'
import { dailyTotals, withoutFixed } from './series'
import type { Currency, Expense, ISODate, MonthKey, Rates, Stay } from './types'

export interface Insight {
  id: string
  tone: 'alerte' | 'info' | 'bien'
  title: string
  /** Toujours avec le chiffre qui déclenche le conseil. */
  detail: string
}

interface Input {
  expenses: readonly Expense[]
  categories: readonly Category[]
  /** Budget du mois, dans la devise affichée. */
  budget: Amounts
  month: MonthKey
  today: ISODate
  currency: Currency
  /** Taux du jour, pour exprimer les seuils dans la devise affichée. */
  rates: Rates
  stay: Stay | null
  /** Dépenses fixes encore à payer ce mois-ci. */
  reserved: number
  format: (amount: number) => string
}

/** Seuils en centimes d'euro : en dessous, l'écart ne mérite pas un conseil. */
const NOTABLE = 1000
const SMALL = 500
const MIN_DAYS = 5
const MIN_SMALL_COUNT = 10

/** Arrondit à l'unité affichée, pour que l'écart soit celui des deux nombres écrits. */
const toUnit = (amount: number) => Math.round(amount / 100) * 100

export function findInsights({
  expenses,
  categories,
  budget,
  month,
  today,
  currency,
  rates,
  stay,
  reserved,
  format,
}: Input): Insight[] {
  const isCurrent = month === monthOf(today)
  const end = isCurrent ? today : lastDay(month)
  const elapsed = countDays(firstDay(month), end)
  const notable = convert(NOTABLE, 'EUR', currency, rates)
  const smallLimit = convert(SMALL, 'EUR', currency, rates)
  const inMonth = expenses.filter(({ date }) => monthOf(date) === month && date <= end)
  if (inMonth.length === 0 || elapsed < MIN_DAYS) return []

  const spent = spentByCategory(inMonth, month, currency)
  const monthName = formatMonth(month).split(' ')[0]!
  const insights: Insight[] = []

  // 1. Les catégories qui vont dépasser leur budget au rythme actuel.
  if (isCurrent) {
    const daysLeft = countDays(today, lastDay(month)) - 1
    for (const { id, label, fixed } of categories) {
      const limit = budget[id] ?? 0
      const used = spent[id] ?? 0
      if (fixed || limit === 0 || used >= limit || daysLeft === 0) continue
      const projected = Math.round((used / elapsed) * (elapsed + daysLeft))
      if (projected - limit < notable) continue
      insights.push({
        id: `pace-${id}`,
        tone: 'alerte',
        title: `${label} : ralentis un peu`,
        detail: `À ce rythme, ${format(projected)} fin ${monthName} pour un budget de ${format(limit)}. Pour tenir : ${format(Math.floor((limit - used) / daysLeft))} par jour.`,
      })
    }
  }

  // 2. La plus forte hausse par rapport au mois précédent, à la même date.
  const previousMonth = addMonths(month, -1)
  const previousEnd = isCurrent
    ? [addDays(firstDay(previousMonth), elapsed - 1), lastDay(previousMonth)].sort()[0]!
    : lastDay(previousMonth)
  const before = spentByCategory(
    expenses.filter(({ date }) => date <= previousEnd),
    previousMonth,
    currency,
  )
  const rises = categories.map(({ id, label }) => ({ id, label, now: spent[id] ?? 0, then: before[id] ?? 0 }))
    .filter(({ now, then }) => then > 0 && now - then >= notable && now >= then * 1.25)
    .sort((a, b) => b.now - b.then - (a.now - a.then))
  const rise = rises[0]
  if (rise) {
    insights.push({
      id: 'rise',
      tone: 'info',
      title: `${rise.label} : ${format(rise.now - rise.then)} de plus`,
      detail: `${format(rise.now)} contre ${format(rise.then)} ${isCurrent ? 'le mois dernier à la même date' : 'le mois précédent'}.`,
    })
  }

  // 3. Les petites dépenses qui s'additionnent.
  const small = inMonth.map((expense) => valueIn(expense, currency)).filter((value) => value < smallLimit)
  const smallTotal = small.reduce((sum, value) => sum + value, 0)
  if (small.length >= MIN_SMALL_COUNT) {
    insights.push({
      id: 'small',
      tone: 'info',
      title: `${format(smallTotal)} en petites dépenses`,
      detail: `${small.length} achats de moins de ${format(smallLimit)} en ${monthName}.`,
    })
  }

  // 4. Un week-end nettement plus cher que la semaine.
  const days = dailyTotals(withoutFixed(inMonth), month, currency).slice(0, elapsed)
  const isWeekend = (_: number, index: number) => weekdayOf(addDays(firstDay(month), index)) >= 5
  const average = (values: number[]) => values.reduce((sum, value) => sum + value, 0) / (values.length || 1)
  const weekend = average(days.filter(isWeekend))
  const week = average(days.filter((value, index) => !isWeekend(value, index)))
  if (elapsed >= 14 && week > 0 && weekend >= week * 1.5) {
    insights.push({
      id: 'weekend',
      tone: 'info',
      title: 'Tes week-ends coûtent plus cher',
      detail: `${format(Math.round(weekend))} par jour en moyenne, contre ${format(Math.round(week))} en semaine.`,
    })
  }

  // 5. Le mois entier reste sous le budget.
  const total = sumAmounts(budget)
  const { projection } = monthOutlook({ expenses, budget: total, today, currency, stay, reserved })
  if (isCurrent && total > 0 && projection !== null && projection <= total) {
    insights.push({
      id: 'on-track',
      tone: 'bien',
      title: `Tu es dans les clous pour ${monthName}`,
      detail: `Fin de mois prévue à ${format(projection)}, soit ${format(toUnit(total) - toUnit(projection))} sous ton budget.`,
    })
  }

  return insights
}
