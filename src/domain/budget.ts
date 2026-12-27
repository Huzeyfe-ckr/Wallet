import { CATEGORIES, getCategory } from './categories'
import { monthOf } from './dates'
import { convert, valueIn } from './money'
import type { Budget, CategoryId, Currency, Expense, MonthKey, Rates } from './types'

export type Amounts = Partial<Record<CategoryId, number>>

export const sumAmounts = (amounts: Amounts): number =>
  Object.values(amounts).reduce((total, amount) => total + amount, 0)

/** Point de départ, en pourcentage du total. Chacun ajuste ensuite. */
const SHARES: Record<CategoryId, number> = {
  logement: 35,
  courses: 18,
  restaurants: 10,
  loisirs: 10,
  factures: 8,
  transport: 6,
  achats: 6,
  divers: 4,
  sante: 3,
}

/** Répartit un total en montants sans centimes dont la somme est exacte. */
export function suggestBudget(total: number): Amounts {
  const amounts: Amounts = {}
  for (const { id } of CATEGORIES) {
    amounts[id] = Math.floor((total * SHARES[id]) / 10000) * 100
  }
  amounts.divers = (amounts.divers ?? 0) + total - sumAmounts(amounts)
  return amounts
}

/** Budget converti dans une devise, au taux du jour. */
export function budgetIn(budget: Budget, currency: Currency, rates: Rates): Amounts {
  return Object.fromEntries(
    Object.entries(budget.amounts).map(([id, amount]) => [id, convert(amount, budget.currency, currency, rates)]),
  )
}

export function spentByCategory(expenses: readonly Expense[], month: MonthKey, currency: Currency): Amounts {
  const totals: Amounts = {}
  for (const expense of expenses) {
    if (monthOf(expense.date) !== month) continue
    totals[expense.category] = (totals[expense.category] ?? 0) + valueIn(expense, currency)
  }
  return totals
}

export type BudgetLevel = 'ok' | 'proche' | 'atteint'

/**
 * Signal à 80 % puis à 100 % du budget. Un loyer payé en une fois remplit son
 * budget par nature : il n'alerte que s'il le dépasse.
 */
export function budgetLevel(id: CategoryId, spent: number, budget: number): BudgetLevel {
  if (spent === 0) return 'ok'
  if (getCategory(id).fixed) return spent > budget ? 'atteint' : 'ok'
  if (spent >= budget) return 'atteint'
  return spent >= budget * 0.8 ? 'proche' : 'ok'
}
