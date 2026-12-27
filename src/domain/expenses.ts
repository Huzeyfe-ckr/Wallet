import { getCategory, type Category } from './categories'
import { monthOf } from './dates'
import { valueIn } from './money'
import type { CategoryId, Currency, Expense, ISODate, MonthKey, Rates } from './types'

export interface ExpenseFilter {
  month?: MonthKey
  category?: CategoryId
  text?: string
}

/** Retire les accents et la casse : « cafe » trouve « Café », « isik » trouve « Işık ». */
function normalize(text: string): string {
  return text
    .toLocaleLowerCase('fr')
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .replaceAll('ı', 'i')
}

export function filterExpenses(
  expenses: readonly Expense[],
  filter: ExpenseFilter,
  categories: readonly Category[],
): Expense[] {
  const text = normalize(filter.text?.trim() ?? '')
  return expenses.filter(
    (expense) =>
      (!filter.month || monthOf(expense.date) === filter.month) &&
      (!filter.category || expense.category === filter.category) &&
      (!text || normalize(`${expense.note} ${getCategory(expense.category, categories).label}`).includes(text)),
  )
}

/** Groupe par jour, le plus récent en premier ; dans un jour, la dernière saisie en premier. */
export function groupByDay(expenses: readonly Expense[]): { date: ISODate; expenses: Expense[] }[] {
  const days = new Map<ISODate, Expense[]>()
  for (const expense of expenses) {
    const day = days.get(expense.date)
    if (day) day.unshift(expense)
    else days.set(expense.date, [expense])
  }
  return [...days]
    .map(([date, items]) => ({ date, expenses: items }))
    .sort((a, b) => b.date.localeCompare(a.date))
}

export function listMonths(expenses: readonly Expense[]): MonthKey[] {
  return [...new Set(expenses.map((expense) => monthOf(expense.date)))].sort().reverse()
}

/**
 * Réécrit les dépenses dans la devise du budget, avec leurs taux d'époque, puis
 * aux taux du jour pour l'affichage. Totaux et budget suivent ainsi la même
 * règle : passer de l'euro à la livre ne change pas la réponse.
 */
export function toReference(expenses: readonly Expense[], reference: Currency, rates: Rates): Expense[] {
  return expenses.map((expense) => ({
    ...expense,
    amount: valueIn(expense, reference, rates),
    currency: reference,
    rates,
  }))
}
