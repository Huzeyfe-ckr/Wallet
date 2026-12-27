import { useMemo } from 'react'
import { CategoryBudgets } from '../components/CategoryBudgets'
import { ExpenseRow } from '../components/ExpenseRow'
import { StayCard } from '../components/StayCard'
import { TodayCard } from '../components/TodayCard'
import { budgetIn, budgetLevel, spentByCategory, sumAmounts, type Amounts } from '../domain/budget'
import { formatDay, monthOf } from '../domain/dates'
import { groupByDay } from '../domain/expenses'
import { monthOutlook } from '../domain/outlook'
import type { CategoryId } from '../domain/types'
import { useApp } from '../state/AppState'
import { useMoney } from '../state/useMoney'

const RECENT = 5

export function DashboardPage() {
  const { data, today } = useApp()
  const { currency } = useMoney()
  const { expenses, settings } = data

  const budget = useMemo(() => budgetIn(data.budget, currency, settings.rate), [data.budget, currency, settings.rate])
  const total = sumAmounts(budget)
  const outlook = useMemo(() => monthOutlook(expenses, total, today, currency, data.stay), [expenses, total, today, currency, data.stay])
  const spent = useMemo(() => spentByCategory(expenses, monthOf(today), currency), [expenses, today, currency])
  const recent = useMemo(
    () => groupByDay(expenses).flatMap((day) => day.expenses).slice(0, RECENT),
    [expenses],
  )

  // Seules les catégories à surveiller remontent sur l'accueil.
  const watched: Amounts = {}
  for (const [id, amount] of Object.entries(spent) as [CategoryId, number][]) {
    if (budget[id] && budgetLevel(amount, budget[id]) !== 'ok') watched[id] = amount
  }
  const watchedBudget = Object.fromEntries(Object.keys(watched).map((id) => [id, budget[id as CategoryId]!]))

  return (
    <div className="dashboard">
      {total > 0 ? (
        <TodayCard outlook={outlook} budget={total} />
      ) : (
        <section className="card empty-card">
          <h1>Commence par ton budget</h1>
          <p className="muted">
            Une fois ton budget fixé, tu verras ici combien tu peux dépenser chaque jour jusqu’à la fin du mois.
          </p>
          <a className="button primary" href="#/budget">
            Créer mon budget
          </a>
        </section>
      )}

      {sumAmounts(watched) > 0 && (
        <section className="stack">
          <h2>À surveiller</h2>
          <CategoryBudgets spent={watched} budget={watchedBudget} />
        </section>
      )}

      {data.stay && <StayCard stay={data.stay} />}

      {recent.length > 0 && (
        <section className="stack">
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
