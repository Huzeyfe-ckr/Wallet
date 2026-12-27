import { useMemo, useState } from 'react'
import { BreakdownChart } from '../charts/BreakdownChart'
import { CalendarChart } from '../charts/CalendarChart'
import { MonthlyChart } from '../charts/MonthlyChart'
import { Insights } from '../components/Insights'
import { MonthPicker } from '../components/MonthPicker'
import { budgetIn, sumAmounts } from '../domain/budget'
import { formatMonth, monthOf } from '../domain/dates'
import { useApp } from '../state/AppState'
import { useMoney } from '../state/useMoney'
import { useUI } from '../state/UIState'

export function AnalysisPage() {
  const { data, today } = useApp()
  const { openExpense } = useUI()
  const [month, setMonth] = useState(monthOf(today))
  const { currency } = useMoney()
  const { rate } = data.settings
  const budget = useMemo(() => budgetIn(data.budget, currency, rate), [data.budget, currency, rate])
  const hasExpenses = data.expenses.some(({ date }) => monthOf(date) === month)

  return (
    <>
      <header className="page-header">
        <h1>Analyses</h1>
        <MonthPicker month={month} onChange={setMonth} />
      </header>
      {hasExpenses ? (
        <div className="dashboard">
          <Insights month={month} budget={budget} />
          <BreakdownChart month={month} />
          <MonthlyChart month={month} budget={sumAmounts(budget)} onSelect={setMonth} />
          <CalendarChart month={month} />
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
