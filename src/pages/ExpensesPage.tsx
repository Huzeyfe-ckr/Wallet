import { Plus, Search } from 'lucide-react'
import { useMemo, useState } from 'react'
import { ExpenseRow } from '../components/ExpenseRow'
import { formatDay, formatMonth } from '../domain/dates'
import { filterExpenses, groupByDay, listMonths } from '../domain/expenses'
import type { CategoryId, Expense } from '../domain/types'
import { useApp } from '../state/AppState'
import { useMoney } from '../state/useMoney'
import { useUI } from '../state/UIState'

export function ExpensesPage() {
  const { data, categories } = useApp()
  const money = useMoney()
  const { openExpense } = useUI()
  const [month, setMonth] = useState('')
  const [category, setCategory] = useState<CategoryId | ''>('')
  const [text, setText] = useState('')

  const months = useMemo(() => listMonths(data.expenses), [data.expenses])
  const shown = useMemo(
    () =>
      filterExpenses(
        data.expenses,
        { month: month || undefined, category: category || undefined, text },
        categories,
      ),
    [data.expenses, month, category, text, categories],
  )
  const days = useMemo(() => groupByDay(shown), [shown])
  const total = (expenses: Expense[]) => expenses.reduce((sum, expense) => sum + money.value(expense), 0)
  const filtered = Boolean(month || category || text.trim())

  if (data.expenses.length === 0) {
    return (
      <>
        <header className="page-header">
          <h1>Dépenses</h1>
        </header>
        <div className="card empty-card">
          <h2>Aucune dépense pour l’instant</h2>
          <p className="muted">Note la première : le montant, la catégorie, et c’est tout.</p>
          <button type="button" className="button primary" onClick={() => openExpense()}>
            Ajouter une dépense
          </button>
        </div>
      </>
    )
  }

  return (
    <>
      <header className="page-header">
        <h1>Dépenses</h1>
        <div className="section-header">
          <p>
            <strong>{money.format(total(shown))}</strong>{' '}
            <span className="muted">
              {shown.length} dépense{shown.length > 1 ? 's' : ''}
            </span>
          </p>
          <button type="button" className="button" onClick={() => openExpense()}>
            <Plus size={18} aria-hidden /> Ajouter une dépense
          </button>
        </div>
      </header>

      <div className="filters">
        <select aria-label="Mois" value={month} onChange={(event) => setMonth(event.target.value)}>
          <option value="">Tous les mois</option>
          {months.map((key) => (
            <option key={key} value={key}>
              {formatMonth(key)}
            </option>
          ))}
        </select>
        <select
          aria-label="Catégorie"
          value={category}
          onChange={(event) => setCategory(event.target.value as CategoryId | '')}
        >
          <option value="">Toutes catégories</option>
          {categories.map(({ id, label }) => (
            <option key={id} value={id}>
              {label}
            </option>
          ))}
        </select>
        <label className="search">
          <Search size={18} aria-hidden />
          <input
            type="search"
            aria-label="Rechercher"
            placeholder="Rechercher"
            value={text}
            onChange={(event) => setText(event.target.value)}
          />
        </label>
      </div>

      {shown.length === 0 && filtered && (
        <div className="card empty-card">
          <p>Aucune dépense ne correspond à ces filtres.</p>
          <button
            type="button"
            className="button"
            onClick={() => {
              setMonth('')
              setCategory('')
              setText('')
            }}
          >
            Effacer les filtres
          </button>
        </div>
      )}

      <div className="stack-lg">
        {days.map((day) => (
          <section key={day.date}>
            <header className="day-header">
              <h2>{formatDay(day.date)}</h2>
              <span>{money.format(total(day.expenses))}</span>
            </header>
            <ul className="list card">
              {day.expenses.map((expense) => (
                <ExpenseRow key={expense.id} expense={expense} />
              ))}
            </ul>
          </section>
        ))}
      </div>
    </>
  )
}
