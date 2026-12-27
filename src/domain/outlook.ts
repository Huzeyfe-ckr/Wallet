import { getCategory } from './categories'
import { countDays, firstDay, lastDay, monthOf } from './dates'
import { valueIn } from './money'
import type { Currency, Expense, ISODate, Stay } from './types'

export interface MonthOutlook {
  spent: number
  /** Budget moins dépenses ; négatif si le budget est dépassé. */
  left: number
  /** Jours restants dans le mois ou jusqu'au retour, aujourd'hui compris. */
  daysLeft: number
  spentToday: number
  /** Ce qu'il reste à dépenser aujourd'hui pour finir le mois dans le budget. */
  leftToday: number
  /** Total prévu en fin de mois, ou `null` s'il est trop tôt pour le dire. */
  projection: number | null
}

/** En dessous, un seul gros achat fausserait la prévision. */
const MIN_DAYS_FOR_PROJECTION = 5

interface Input {
  expenses: readonly Expense[]
  /** Budget total du mois, dans la devise demandée. */
  budget: number
  today: ISODate
  currency: Currency
  stay?: Stay | null
  /** Dépenses fixes encore à payer ce mois-ci. */
  reserved?: number
}

export function monthOutlook({ expenses, budget, today, currency, stay, reserved = 0 }: Input): MonthOutlook {
  const month = monthOf(today)
  let from = firstDay(month)
  let to = lastDay(month)
  // Le mois d'arrivée et le mois du retour sont plus courts.
  if (stay && stay.start <= today && today <= stay.end) {
    if (stay.start > from) from = stay.start
    if (stay.end < to) to = stay.end
  }
  let spent = 0
  let spentToday = 0
  let fixed = 0
  let current = 0

  for (const expense of expenses) {
    if (monthOf(expense.date) !== month) continue
    const value = valueIn(expense, currency)
    spent += value
    if (expense.date === today) spentToday += value
    if (getCategory(expense.category).fixed) fixed += value
    else if (expense.date <= today) current += value
  }

  const daysLeft = countDays(today, to)
  const elapsed = countDays(from, today)
  const allowance = Math.floor((budget - reserved - (spent - spentToday)) / daysLeft)

  return {
    spent,
    left: budget - spent,
    daysLeft,
    spentToday,
    leftToday: allowance - spentToday,
    projection:
      elapsed < MIN_DAYS_FOR_PROJECTION
        ? null
        : Math.round(fixed + reserved + (current / elapsed) * countDays(from, to)),
  }
}
