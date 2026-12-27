import { useMemo, useState } from 'react'
import { BudgetForm } from '../components/BudgetForm'
import { CategoryBudgets } from '../components/CategoryBudgets'
import { Dialog } from '../components/Dialog'
import { MonthPicker } from '../components/MonthPicker'
import { RecurringSection } from '../components/RecurringSection'
import { StaySection } from '../components/StaySection'
import { budgetIn, spentByCategory, sumAmounts } from '../domain/budget'
import { monthOf } from '../domain/dates'
import { useApp } from '../state/AppState'
import { useMoney } from '../state/useMoney'
import { useUI } from '../state/UIState'

export function BudgetPage() {
  const { data, dispatch, aggregated, today } = useApp()
  const { notify } = useUI()
  const money = useMoney()
  const [month, setMonth] = useState(monthOf(today))
  const [editing, setEditing] = useState(false)
  const { rate } = data.settings

  const spent = useMemo(
    () => spentByCategory(aggregated, month, money.currency),
    [aggregated, month, money.currency],
  )
  const budget = useMemo(() => budgetIn(data.budget, money.currency, rate), [data.budget, money.currency, rate])
  const total = sumAmounts(budget)

  return (
    <>
      <header className="page-header">
        <h1>Budget</h1>
        {total > 0 && <MonthPicker month={month} onChange={setMonth} />}
      </header>

      <div className="columns">
        {total === 0 ? (
          <div className="card empty-card">
            <h2>Fixe ton budget du mois</h2>
            <p className="muted">
              Donne un total, l’app le répartit entre le logement, les courses, les loisirs et le reste. Tu ajustes ensuite.
            </p>
            <button type="button" className="button primary" onClick={() => setEditing(true)}>
              Créer mon budget
            </button>
          </div>
        ) : (
          <div className="stack-lg">
            <div className="section-header">
              <p>
                <strong>{money.format(sumAmounts(spent), true)}</strong> dépensés sur {money.format(total, true)}
              </p>
              <button type="button" className="button" onClick={() => setEditing(true)}>
                Modifier le budget
              </button>
            </div>
            <CategoryBudgets spent={spent} budget={budget} />
          </div>
        )}
        <div className="stack-lg">
          <RecurringSection />
          <StaySection />
        </div>
      </div>

      {editing && (
        <Dialog title="Budget mensuel" onClose={() => setEditing(false)}>
          <BudgetForm
            budget={data.budget}
            rate={rate}
            onCancel={() => setEditing(false)}
            onSubmit={(next) => {
              dispatch({ type: 'budget/set', budget: next })
              notify({ message: 'Budget enregistré' })
              setEditing(false)
            }}
          />
        </Dialog>
      )}
    </>
  )
}
