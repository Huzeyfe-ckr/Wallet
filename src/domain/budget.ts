import { FALLBACK, isFixed } from './categories'
import { monthOf } from './dates'
import { convert, valueIn } from './money'
import type { Budget, CategoryId, Currency, Expense, MonthKey, Rates } from './types'

export type Amounts = Record<CategoryId, number>

export const sumAmounts = (amounts: Amounts): number =>
  Object.values(amounts).reduce((total, amount) => total + amount, 0)

/** Point de départ, en pourcentage du total. Chacun ajuste ensuite. */
const SHARES: Readonly<Record<CategoryId, number>> = {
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

/** Part d'une catégorie personnelle, à défaut d'en savoir plus. */
const CUSTOM_SHARE = 4

/** Répartit un total entre des catégories, en montants sans centimes dont la somme est exacte. */
export function suggestBudget(total: number, ids: readonly CategoryId[] = Object.keys(SHARES)): Amounts {
  const share = (id: CategoryId) => SHARES[id] ?? CUSTOM_SHARE
  const sum = ids.reduce((acc, id) => acc + share(id), 0)
  const amounts: Amounts = {}
  for (const id of ids) amounts[id] = Math.floor((total * share(id)) / sum / 100) * 100
  // Les arrondis vont à Divers ou, s'il n'est pas là, à la dernière catégorie.
  const rest = ids.includes(FALLBACK.id) ? FALLBACK.id : ids.at(-1)
  if (rest) amounts[rest] = (amounts[rest] ?? 0) + total - sumAmounts(amounts)
  return amounts
}

/**
 * Vide un poste et partage son montant entre les autres, au prorata : le total
 * ne change pas. Le logement et les factures ne reçoivent rien, leur montant ne
 * se choisit pas. `null` s'il n'y a rien à partager ou personne à qui donner.
 */
export function redistribute(amounts: Amounts, from: CategoryId): Amounts | null {
  const { [from]: freed = 0, ...others } = amounts
  const receivers = Object.entries(others).filter(([id, amount]) => amount > 0 && !isFixed(id))
  if (freed === 0 || receivers.length === 0) return null

  const sum = receivers.reduce((total, [, amount]) => total + amount, 0)
  const shares = receivers.map(([id, amount]) => {
    const exact = (freed * amount) / sum
    const share = Math.floor(exact / 100) * 100
    return { id, share, missing: exact - share }
  })
  // Les unités perdues par l'arrondi vont à ceux qui en ont perdu le plus.
  let left = freed - shares.reduce((total, { share }) => total + share, 0)
  for (const { id, share } of shares.toSorted((a, b) => b.missing - a.missing)) {
    const extra = Math.min(100, left)
    left -= extra
    others[id] = others[id]! + share + extra
  }
  return others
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
  if (isFixed(id)) return spent > budget ? 'atteint' : 'ok'
  if (spent >= budget) return 'atteint'
  return spent >= budget * 0.8 ? 'proche' : 'ok'
}
