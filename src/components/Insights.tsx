import { CircleCheck, Lightbulb, TriangleAlert } from 'lucide-react'
import { useMemo } from 'react'
import type { Amounts } from '../domain/budget'
import { formatMoney } from '../domain/money'
import { findInsights } from '../domain/insights'
import type { MonthKey } from '../domain/types'
import { useApp } from '../state/AppState'
import { useReserved } from '../state/useReserved'

const ICONS = { alerte: TriangleAlert, info: Lightbulb, bien: CircleCheck }

export function Insights({ month, budget }: { month: MonthKey; budget: Amounts }) {
  const { data, aggregated: expenses, categories, rates, today } = useApp()
  const { stay, settings } = data
  const reserved = useReserved()
  const insights = useMemo(
    () =>
      findInsights({
        expenses,
        categories,
        budget,
        month,
        today,
        currency: settings.display,
        rates,
        stay,
        reserved,
        format: (amount) => formatMoney(amount, settings.display, true),
      }),
    [expenses, categories, budget, month, today, settings.display, rates, stay, reserved],
  )
  if (insights.length === 0) return null

  return (
    <section className="card stack">
      <h2>À retenir</h2>
      <ul className="insights">
        {insights.map(({ id, tone, title, detail }) => {
          const Icon = ICONS[tone]
          return (
            <li key={id} data-tone={tone}>
              <Icon size={20} strokeWidth={1.75} aria-hidden />
              <div>
                <strong>{title}</strong>
                <p className="muted">{detail}</p>
              </div>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
