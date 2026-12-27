import { Plus } from 'lucide-react'
import { useState } from 'react'
import { CategoryIcon } from './components/CategoryIcon'
import { Dialog } from './components/Dialog'
import { ExpenseForm } from './components/ExpenseForm'
import { getCategory } from './domain/categories'
import { formatDay } from './domain/dates'
import { formatMoney } from './domain/money'
import { AppProvider, useApp } from './state/AppState'

export function App() {
  return (
    <AppProvider>
      <Home />
    </AppProvider>
  )
}

function Home() {
  const { data, dispatch } = useApp()
  const [adding, setAdding] = useState(false)

  return (
    <main className="page">
      <header className="page-header">
        <h1>Cüzdan</h1>
        <button type="button" className="button primary" onClick={() => setAdding(true)}>
          <Plus size={18} aria-hidden /> Ajouter une dépense
        </button>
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
              <span className="list-amount">{formatMoney(expense.amount)}</span>
            </li>
          ))}
        </ul>
      )}

      {adding && (
        <Dialog title="Nouvelle dépense" onClose={() => setAdding(false)}>
          <ExpenseForm
            onCancel={() => setAdding(false)}
            onSubmit={(draft) => {
              dispatch({ type: 'expense/add', expense: { ...draft, id: crypto.randomUUID() } })
              setAdding(false)
            }}
          />
        </Dialog>
      )}
    </main>
  )
}
