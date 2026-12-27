import { getCategory, type Category } from './categories'
import { rateBetween, valueIn } from './money'
import type { Expense, Rates } from './types'

const COLUMNS = ['Date', 'Catégorie', 'Note', 'Montant', 'Devise', 'Taux pour 1 €', 'Montant EUR', 'Montant TRY']

const number = (value: number, digits = 2) => value.toFixed(digits).replace('.', ',')

function text(value: string): string {
  // Un tableur exécute une cellule qui commence par = + - ou @ : on la neutralise.
  const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value
  return /[";\n\r]/.test(safe) ? `"${safe.replaceAll('"', '""')}"` : safe
}

/** CSV au format attendu par un tableur en français : point-virgule et virgule décimale. */
export function toCSV(expenses: readonly Expense[], today: Rates, categories: readonly Category[]): string {
  const rows = expenses
    .toSorted((a, b) => a.date.localeCompare(b.date))
    .map((expense) => [
      expense.date,
      text(getCategory(expense.category, categories).label),
      text(expense.note),
      number(expense.amount / 100),
      expense.currency,
      number(rateBetween('EUR', expense.currency, expense.rates, today), 4),
      number(valueIn(expense, 'EUR', today) / 100),
      number(valueIn(expense, 'TRY', today) / 100),
    ])
  // La marque d'ordre des octets fait lire les accents correctement à Excel.
  return `\ufeff${[COLUMNS, ...rows].map((row) => row.join(';')).join('\r\n')}\r\n`
}
