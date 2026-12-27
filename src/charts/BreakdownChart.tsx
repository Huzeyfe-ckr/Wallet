import { useMemo } from 'react'
import { CategoryIcon } from '../components/CategoryIcon'
import { breakdown } from '../domain/breakdown'
import { addMonths, formatMonth } from '../domain/dates'
import type { MonthKey } from '../domain/types'
import { useApp } from '../state/AppState'
import { useMoney } from '../state/useMoney'
import { ChartCard } from './ChartCard'

const percent = new Intl.NumberFormat('fr-FR', { style: 'percent', maximumFractionDigits: 0 })

const KINDS = [
  { key: 'besoins', label: 'Besoins', series: 'series-1' },
  { key: 'envies', label: 'Envies', series: 'series-2' },
] as const

/** En dessous de cette part, le pourcentage ne tient pas dans le bloc. */
const MIN_LABELLED_SHARE = 0.12

export function BreakdownChart({ month }: { month: MonthKey }) {
  const { aggregated, categories } = useApp()
  const money = useMoney()
  const result = useMemo(
    () => breakdown(aggregated, month, money.currency, categories),
    [aggregated, month, money.currency, categories],
  )
  const highest = result.categories[0]?.amount ?? 1
  const previousName = formatMonth(addMonths(month, -1)).split(' ')[0]!

  return (
    <ChartCard
      title="Où part ton argent"
      subtitle={`${money.format(result.total, true)} en ${formatMonth(month)}`}
      table={{
        columns: ['Catégorie', 'Montant', 'Part', previousName],
        rows: result.categories.map(({ category, amount, share, previous }) => [
          category.label,
          money.format(amount),
          percent.format(share),
          money.format(previous),
        ]),
      }}
    >
      <ul className="legend">
        {KINDS.map(({ key, label, series }) => (
          <li key={key}>
            <span className={`key block ${series}`} /> {label}
          </li>
        ))}
      </ul>
      <div className="segments">
        {KINDS.map(({ key, label, series }) => {
          const share = result.total === 0 ? 0 : result[key] / result.total
          if (share === 0) return null
          const text = `${label} : ${money.format(result[key], true)}, ${percent.format(share)}`
          return (
            <div key={key} className={series} style={{ flexGrow: share }} role="img" aria-label={text} title={text}>
              {share >= MIN_LABELLED_SHARE && percent.format(share)}
            </div>
          )
        })}
      </div>
      <ul className="bars">
        {result.categories.map(({ category, amount, share, previous }) => (
          <li
            key={category.id}
            title={`${category.label} : ${percent.format(share)} du mois. ${money.format(previous, true)} en ${previousName}.`}
          >
            <span className="bar-label">
              <CategoryIcon category={category} size={18} />
              {category.label}
            </span>
            <span className="bar-track">
              <span
                className={`bar ${category.kind === 'besoin' ? 'series-1' : 'series-2'}`}
                style={{ width: `${(amount / highest) * 100}%` }}
              />
            </span>
            <span className="bar-value">{money.format(amount, true)}</span>
          </li>
        ))}
      </ul>
    </ChartCard>
  )
}
