import { countDays } from './dates'
import { convert, valueIn } from './money'
import type { Currency, Expense, Income, ISODate, Rates, Stay } from './types'

export interface StayOutlook {
  phase: 'avant' | 'pendant' | 'fini'
  /** Rentrées reçues moins dépenses, à ce jour. */
  balance: number
  /** Rentrées attendues d'ici la fin du séjour. */
  upcoming: number
  daysLeft: number
  totalDays: number
  /** Ce qu'on peut dépenser par jour jusqu'au retour, ou `null` si le séjour est fini. */
  perDay: number | null
}

interface Input {
  expenses: readonly Expense[]
  incomes: readonly Income[]
  stay: Stay
  today: ISODate
  currency: Currency
  /** Taux du jour, pour afficher le solde dans la devise choisie. */
  rates: Rates
}

export function stayOutlook({ expenses, incomes, stay, today, currency, rates }: Input): StayOutlook {
  // Le solde se calcule en euros aux taux d'époque, puis se convertit au taux du jour.
  const total = (entries: readonly (Expense | Income)[]) =>
    entries.reduce((sum, entry) => sum + valueIn(entry, 'EUR', rates), 0)
  const show = (amount: number) => convert(amount, 'EUR', currency, rates)

  const received = total(incomes.filter(({ date }) => date <= today))
  const spent = total(expenses.filter(({ date }) => date <= today))
  const upcoming = total(incomes.filter(({ date }) => date > today && date <= stay.end))

  const phase = today < stay.start ? 'avant' : today > stay.end ? 'fini' : 'pendant'
  const daysLeft = phase === 'fini' ? 0 : countDays(phase === 'avant' ? stay.start : today, stay.end)

  return {
    phase,
    balance: show(received - spent),
    upcoming: show(upcoming),
    daysLeft,
    totalDays: countDays(stay.start, stay.end),
    perDay: daysLeft === 0 ? null : show(Math.floor((received - spent + upcoming) / daysLeft)),
  }
}
