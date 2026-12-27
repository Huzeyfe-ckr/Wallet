import { spentByCategory, sumAmounts } from './budget'
import type { Category } from './categories'
import { addMonths } from './dates'
import type { Currency, Expense, MonthKey } from './types'

export interface CategoryShare {
  category: Category
  amount: number
  /** Part du total du mois, de 0 à 1. */
  share: number
  previous: number
}

export interface Breakdown {
  total: number
  besoins: number
  envies: number
  categories: CategoryShare[]
}

/** Répartition du mois, de la plus grosse catégorie à la plus petite. */
export function breakdown(
  expenses: readonly Expense[],
  month: MonthKey,
  currency: Currency,
  known: readonly Category[],
): Breakdown {
  const spent = spentByCategory(expenses, month, currency)
  const before = spentByCategory(expenses, addMonths(month, -1), currency)
  const total = sumAmounts(spent)

  const categories = known.map((category) => ({
    category,
    amount: spent[category.id] ?? 0,
    share: total === 0 ? 0 : (spent[category.id] ?? 0) / total,
    previous: before[category.id] ?? 0,
  }))
    .filter(({ amount }) => amount > 0)
    .sort((a, b) => b.amount - a.amount)

  const sumKind = (kind: Category['kind']) =>
    categories.reduce((sum, item) => sum + (item.category.kind === kind ? item.amount : 0), 0)

  return { total, besoins: sumKind('besoin'), envies: sumKind('envie'), categories }
}
