import { useState } from 'react'
import { BreakdownChart } from '../charts/BreakdownChart'
import { MonthPicker } from '../components/MonthPicker'
import { formatMonth, monthOf } from '../domain/dates'
import { useApp } from '../state/AppState'
import { useUI } from '../state/UIState'

export function AnalysisPage() {
  const { data, today } = useApp()
  const { openExpense } = useUI()
  const [month, setMonth] = useState(monthOf(today))
  const hasExpenses = data.expenses.some(({ date }) => monthOf(date) === month)

  return (
    <>
      <header className="page-header">
        <h1>Analyses</h1>
        <MonthPicker month={month} onChange={setMonth} />
      </header>
      {hasExpenses ? (
        <div className="dashboard">
          <BreakdownChart month={month} />
        </div>
      ) : (
        <div className="card empty-card">
          <h2>Rien à analyser en {formatMonth(month)}</h2>
          <p className="muted">Les graphiques apparaissent dès la première dépense du mois.</p>
          <button type="button" className="button primary" onClick={() => openExpense()}>
            Ajouter une dépense
          </button>
        </div>
      )}
    </>
  )
}
