import { getCategory } from './categories'
import { valueIn } from './money'
import type { Expense } from './types'

const COLUMNS = ['Date', 'Catégorie', 'Note', 'Montant', 'Devise', 'Taux', 'Montant EUR', 'Montant TRY']

const number = (value: number) => value.toFixed(2).replace('.', ',')

function text(value: string): string {
  // Un tableur exécute une cellule qui commence par = + - ou @ : on la neutralise.
  const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value
  return /[";\n\r]/.test(safe) ? `"${safe.replaceAll('"', '""')}"` : safe
}

/** CSV au format attendu par un tableur en français : point-virgule et virgule décimale. */
export function toCSV(expenses: readonly Expense[]): string {
  const rows = expenses
    .toSorted((a, b) => a.date.localeCompare(b.date))
    .map((expense) => [
      expense.date,
      text(getCategory(expense.category).label),
      text(expense.note),
      number(expense.amount / 100),
      expense.currency,
      number(expense.rate),
      number(valueIn(expense, 'EUR') / 100),
      number(valueIn(expense, 'TRY') / 100),
    ])
  // La marque d'ordre des octets fait lire les accents correctement à Excel.
  return `\ufeff${[COLUMNS, ...rows].map((row) => row.join(';')).join('\r\n')}\r\n`
}
