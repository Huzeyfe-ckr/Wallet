import { addMonths, lastDay, monthOf } from './dates'
import { convert } from './money'
import type { Currency, Expense, ISODate, MonthKey, Rates, Recurring, Stay } from './types'

/** Échéance d'un mois donné. Le 31 tombe le dernier jour des mois plus courts. */
export function occurrence(start: ISODate, month: MonthKey): ISODate {
  const date = `${month}-${start.slice(8)}`
  const end = lastDay(month)
  return date > end ? end : date
}

const nextMonth = (recurring: Recurring): MonthKey =>
  recurring.lastMonth ? addMonths(recurring.lastMonth, 1) : monthOf(recurring.start)

/**
 * Ajoute les échéances arrivées depuis la dernière fois. `lastMonth` retient où
 * on en est : une échéance supprimée à la main ne revient pas.
 */
export function applyRecurring(
  recurrings: readonly Recurring[],
  today: ISODate,
  /** Taux du jour à figer dans une dépense de cette devise. */
  ratesFor: (currency: Currency) => Rates,
  stay: Stay | null,
): { expenses: Expense[]; recurring: Recurring[] } {
  const expenses: Expense[] = []
  const recurring = recurrings.map((item) => {
    let { lastMonth } = item
    for (let month = nextMonth(item); month <= monthOf(today); month = addMonths(month, 1)) {
      const date = occurrence(item.start, month)
      if (date > today || (stay && date > stay.end)) break
      expenses.push({
        id: `${item.id}:${month}`,
        date,
        amount: item.amount,
        currency: item.currency,
        rates: ratesFor(item.currency),
        category: item.category,
        note: item.note,
      })
      lastMonth = month
    }
    return lastMonth === item.lastMonth ? item : { ...item, lastMonth }
  })
  return { expenses, recurring }
}

/** Prochaine échéance, ou `null` si elle tombe après le retour. */
export function nextOccurrence(recurring: Recurring, stay: Stay | null): ISODate | null {
  const date = occurrence(recurring.start, nextMonth(recurring))
  return stay && date > stay.end ? null : date
}

/** Échéances encore à payer ce mois-ci : à ne pas compter comme disponibles. */
export function reservedThisMonth(
  recurrings: readonly Recurring[],
  today: ISODate,
  stay: Stay | null,
  currency: Currency,
  rates: Rates,
): number {
  return recurrings.reduce((total, item) => {
    const date = nextOccurrence(item, stay)
    const isDue = date !== null && date > today && monthOf(date) === monthOf(today)
    return isDue ? total + convert(item.amount, item.currency, currency, rates) : total
  }, 0)
}
