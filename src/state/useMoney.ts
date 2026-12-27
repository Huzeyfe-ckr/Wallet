import { convert, formatMoney, valueIn } from '../domain/money'
import type { Currency, Expense } from '../domain/types'
import { useApp } from './AppState'

/** Affiche les montants dans la devise choisie par l'utilisateur. */
export function useMoney() {
  const { data, rates } = useApp()
  const { display } = data.settings
  return {
    currency: display,
    format: (amount: number, round = false) => formatMoney(amount, display, round),
    value: (entry: Pick<Expense, 'amount' | 'currency' | 'rates'>) => valueIn(entry, display, rates),
    /** Convertit au taux du jour, pour ce qui n'est pas une dépense passée. */
    fromToday: (amount: number, currency: Currency) => convert(amount, currency, display, rates),
  }
}
