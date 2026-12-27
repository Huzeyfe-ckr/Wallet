import { addDays, addMonths, countDays, firstDay, lastDay, monthOf } from './dates'
import { valueIn } from './money'
import type { Currency, Expense, ISODate, MonthKey } from './types'

/** Total des dépenses, jour par jour du 1er au dernier jour du mois. */
export function dailyTotals(expenses: readonly Expense[], month: MonthKey, currency: Currency): number[] {
  const totals = new Array<number>(countDays(firstDay(month), lastDay(month))).fill(0)
  for (const expense of expenses) {
    if (monthOf(expense.date) !== month) continue
    totals[Number(expense.date.slice(8)) - 1]! += valueIn(expense, currency)
  }
  return totals
}

export interface CumulativePoint {
  day: number
  date: ISODate
  /** `null` pour les jours à venir : la courbe s'arrête à aujourd'hui. */
  current: number | null
  previous: number
}

/** Dépenses cumulées du mois, à côté de celles du mois précédent. */
export function cumulative(
  expenses: readonly Expense[],
  month: MonthKey,
  today: ISODate,
  currency: Currency,
): CumulativePoint[] {
  const current = dailyTotals(expenses, month, currency)
  const previous = dailyTotals(expenses, addMonths(month, -1), currency)
  let currentSum = 0
  let previousSum = 0

  return current.map((amount, index) => {
    const date = addDays(firstDay(month), index)
    currentSum += amount
    // Un mois précédent plus court garde son total sur les derniers jours.
    previousSum += previous[index] ?? 0
    return { day: index + 1, date, current: date <= today ? currentSum : null, previous: previousSum }
  })
}
