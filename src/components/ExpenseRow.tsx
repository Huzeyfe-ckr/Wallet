import { getCategory } from '../domain/categories'
import { formatMoney } from '../domain/money'
import type { Expense } from '../domain/types'
import { useMoney } from '../state/useMoney'
import { useUI } from '../state/UIState'
import { CategoryIcon } from './CategoryIcon'

export function ExpenseRow({ expense, detail }: { expense: Expense; detail?: string }) {
  const money = useMoney()
  const { openExpense } = useUI()
  const { label } = getCategory(expense.category)
  const subtitle = detail ?? (expense.note ? label : '')

  return (
    <li>
      <button type="button" className="list-row" onClick={() => openExpense(expense)}>
        <span className="list-icon">
          <CategoryIcon id={expense.category} />
        </span>
        <span className="list-main">
          <strong>{expense.note || label}</strong>
          {subtitle && <span className="muted">{subtitle}</span>}
        </span>
        <span className="list-amount">
          {money.format(money.value(expense))}
          {expense.currency !== money.currency && (
            <span className="muted">{formatMoney(expense.amount, expense.currency)}</span>
          )}
        </span>
      </button>
    </li>
  )
}
