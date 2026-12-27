import { formatMoney, valueIn } from '../domain/money'
import type { Expense } from '../domain/types'
import { useApp } from './AppState'

/** Affiche les montants dans la devise choisie par l'utilisateur. */
export function useMoney() {
  const { display } = useApp().data.settings
  return {
    currency: display,
    format: (amount: number, round = false) => formatMoney(amount, display, round),
    value: (entry: Pick<Expense, 'amount' | 'currency' | 'rate'>) => valueIn(entry, display),
  }
}
