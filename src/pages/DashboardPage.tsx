import { useMemo } from 'react'
import { CumulativeChart } from '../charts/CumulativeChart'
import { CategoryBudgets } from '../components/CategoryBudgets'
import { ExpenseRow } from '../components/ExpenseRow'
import { StayCard } from '../components/StayCard'
import { TodayCard } from '../components/TodayCard'
import { budgetIn, budgetLevel, spentByCategory, sumAmounts, type Amounts } from '../domain/budget'
import { formatDay, monthOf } from '../domain/dates'
import { createDemo } from '../domain/demo'
import { groupByDay } from '../domain/expenses'
import { monthOutlook } from '../domain/outlook'
import { useApp } from '../state/AppState'
import { useMoney } from '../state/useMoney'
import { useReserved } from '../state/useReserved'
import { useUI } from '../state/UIState'

const RECENT = 5

export function DashboardPage() {
  const { data, dispatch, aggregated, rates, today } = useApp()
  const { currency } = useMoney()
  const { openExpense } = useUI()
  const { expenses } = data
  // L'exemple remplace tout : on ne le propose que s'il n'y a rien à perdre.
  const isEmpty = expenses.length === 0 && data.incomes.length === 0 && data.categories.length === 0 && !data.stay

  const budget = useMemo(() => budgetIn(data.budget, currency, rates), [data.budget, currency, rates])
  const total = sumAmounts(budget)
  const reserved = useReserved()
  const outlook = useMemo(
    () => monthOutlook({ expenses: aggregated, budget: total, today, currency, stay: data.stay, reserved }),
    [aggregated, total, today, currency, data.stay, reserved],
  )
  const spent = useMemo(() => spentByCategory(aggregated, monthOf(today), currency), [aggregated, today, currency])
  const recent = useMemo(
    () => groupByDay(expenses).flatMap((day) => day.expenses).slice(0, RECENT),
    [expenses],
  )

  // Seules les catégories à surveiller remontent sur l'accueil.
  const watched: Amounts = {}
  for (const [id, amount] of Object.entries(spent)) {
    if (budget[id] && budgetLevel(id, amount, budget[id]) !== 'ok') watched[id] = amount
  }
  const watchedBudget = Object.fromEntries(Object.keys(watched).map((id) => [id, budget[id]!]))

  return (
    <div className="dashboard">
      {total > 0 ? (
        <TodayCard outlook={outlook} budget={total} reserved={reserved} />
      ) : (
        <section className="card empty-card">
          <h1>Commence par ton budget</h1>
          <p className="muted">
            Une fois ton budget fixé, tu verras ici combien tu peux dépenser chaque jour jusqu’à la fin du mois.
          </p>
          <div className="button-row">
            <a className="button primary" href="#/budget">
              Créer mon budget
            </a>
            <button type="button" className="button" onClick={() => openExpense()}>
              Ajouter une dépense
            </button>
            {isEmpty && (
              <button
                type="button"
                className="button"
                onClick={() => dispatch({ type: 'data/replace', data: createDemo(today, data.settings) })}
              >
                Essayer avec un exemple
              </button>
            )}
          </div>
        </section>
      )}

      {expenses.length > 0 && <CumulativeChart month={monthOf(today)} budget={total} />}

      {data.stay && <StayCard stay={data.stay} />}

      {sumAmounts(watched) > 0 && (
        <section className="stack half">
          <div className="section-header">
            <h2>À surveiller</h2>
            <a className="text-link" href="#/budget">
              Voir le budget
            </a>
          </div>
          <CategoryBudgets spent={watched} budget={watchedBudget} />
        </section>
      )}

      {recent.length > 0 && (
        <section className="stack half">
          <div className="section-header">
            <h2>Dernières dépenses</h2>
            <a className="text-link" href="#/depenses">
              Tout voir
            </a>
          </div>
          <ul className="list card">
            {recent.map((expense) => (
              <ExpenseRow key={expense.id} expense={expense} detail={formatDay(expense.date)} />
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}
