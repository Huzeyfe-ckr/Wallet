import { CategoryIcon } from '../components/CategoryIcon'
import { getCategory } from '../domain/categories'
import { formatDay } from '../domain/dates'
import { formatMoney } from '../domain/money'
import { useApp } from '../state/AppState'
import { useMoney } from '../state/useMoney'

export function ExpensesPage() {
  const { data } = useApp()
  const money = useMoney()

  return (
    <>
      <header className="page-header">
        <h1>Dépenses</h1>
      </header>
      {data.expenses.length === 0 ? (
        <p className="empty">Aucune dépense pour l’instant.</p>
      ) : (
        <ul className="list card">
          {data.expenses.map((expense) => (
            <li key={expense.id} className="list-row">
              <span className="list-icon">
                <CategoryIcon id={expense.category} />
              </span>
              <span className="list-main">
                <strong>{expense.note || getCategory(expense.category).label}</strong>
                <span className="muted">{formatDay(expense.date)}</span>
              </span>
              <span className="list-amount">
                {money.format(money.value(expense))}
                {expense.currency !== money.currency && (
                  <span className="muted">{formatMoney(expense.amount, expense.currency)}</span>
                )}
              </span>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}
