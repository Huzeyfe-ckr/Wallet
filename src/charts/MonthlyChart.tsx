import { useMemo, useState, type KeyboardEvent } from 'react'
import { formatMonth, formatShortMonth } from '../domain/dates'
import { monthlyTotals } from '../domain/series'
import type { MonthKey } from '../domain/types'
import { useApp } from '../state/AppState'
import { useMoney } from '../state/useMoney'
import { ChartCard } from './ChartCard'
import { linear, niceTicks } from './scale'
import { Tooltip } from './Tooltip'
import { useWidth } from './useWidth'

const HEIGHT = 240
const MARGIN = { top: 26, right: 8, bottom: 28, left: 56 }
const COUNT = 6
const BAR = 24
const GAP = 2

/** Rectangle aux coins hauts arrondis, droit à la base. */
function column(x: number, top: number, bottom: number, radius: number): string {
  const r = Math.min(radius, Math.max(bottom - top, 0))
  return `M${x},${bottom}V${top + r}Q${x},${top} ${x + r},${top}H${x + BAR - r}Q${x + BAR},${top} ${x + BAR},${top + r}V${bottom}Z`
}

interface Props {
  month: MonthKey
  budget: number
  onSelect: (month: MonthKey) => void
}

export function MonthlyChart({ month, budget, onSelect }: Props) {
  const { aggregated, categories } = useApp()
  const money = useMoney()
  const [ref, width] = useWidth(480)
  const [active, setActive] = useState<number | null>(null)
  const months = useMemo(
    () => monthlyTotals(aggregated, month, COUNT, money.currency, categories),
    [aggregated, month, money.currency, categories],
  )

  const highest = Math.max(budget, ...months.map(({ total }) => total))
  const ticks = niceTicks(highest / 100).map((tick) => tick * 100)
  const y = linear([0, ticks.at(-1) || 1], [HEIGHT - MARGIN.bottom, MARGIN.top])
  const band = (width - MARGIN.left - MARGIN.right) / COUNT
  const center = (index: number) => MARGIN.left + band * (index + 0.5)
  const point = active === null ? null : months[active]

  function onKeyDown(event: KeyboardEvent) {
    const offset = { ArrowLeft: -1, ArrowRight: 1 }[event.key]
    if (offset) {
      event.preventDefault()
      setActive((index) => Math.min(COUNT - 1, Math.max(0, (index ?? COUNT) + offset)))
    } else if (event.key === 'Enter' && point) onSelect(point.month)
  }

  return (
    <ChartCard
      half
      title="Mois par mois"
      subtitle="Clique sur un mois pour l’analyser"
      table={{
        columns: ['Mois', 'Besoins', 'Envies', 'Total', 'Budget'],
        rows: months.map((item) => [
          formatMonth(item.month),
          money.format(item.besoins),
          money.format(item.envies),
          money.format(item.total),
          budget > 0 ? money.format(budget) : '–',
        ]),
      }}
    >
      <ul className="legend">
        <li>
          <span className="key block series-1" /> Besoins
        </li>
        <li>
          <span className="key block series-2" /> Envies
        </li>
      </ul>
      <div className="chart" ref={ref}>
        <svg
          width={width}
          height={HEIGHT}
          role="img"
          aria-label="Dépenses des six derniers mois, besoins et envies. Flèches pour lire chaque mois, Entrée pour l’ouvrir."
          tabIndex={0}
          onKeyDown={onKeyDown}
          onFocus={() => setActive((index) => index ?? COUNT - 1)}
          onBlur={() => setActive(null)}
          onPointerLeave={() => setActive(null)}
        >
          {ticks.map((tick) => (
            <g key={tick}>
              <line className={tick === 0 ? 'axis' : 'grid'} x1={MARGIN.left} x2={width - MARGIN.right} y1={y(tick)} y2={y(tick)} />
              <text className="tick" x={MARGIN.left - 8} y={y(tick)} dy="0.32em" textAnchor="end">
                {money.format(tick, true)}
              </text>
            </g>
          ))}
          {months.map((item, index) => {
            const x = center(index) - BAR / 2
            const split = y(item.besoins)
            // L'espace de 2 px sépare les deux parts sans dessiner de contour.
            const enviesBottom = item.besoins > 0 ? split - GAP : split
            return (
              <g key={item.month}>
                {item.besoins > 0 && (
                  <path className="column series-1" d={column(x, split, y(0), item.envies > 0 ? 0 : 4)} />
                )}
                {item.envies > 0 && (
                  <path
                    className="column series-2"
                    d={column(x, Math.min(y(item.total), enviesBottom - 1), enviesBottom, 4)}
                  />
                )}
                <text
                  className={`tick${item.month === month ? ' selected' : ''}`}
                  x={center(index)}
                  y={HEIGHT - 8}
                  textAnchor="middle"
                >
                  {formatShortMonth(item.month)}
                </text>
              </g>
            )
          })}
          {budget > 0 && (
            <>
              <line className="reference" x1={MARGIN.left} x2={width - MARGIN.right} y1={y(budget)} y2={y(budget)} />
              <text className="reference-label" x={MARGIN.left + 4} y={y(budget) - 7}>
                Budget {money.format(budget, true)}
              </text>
            </>
          )}
          {months.map((item, index) => (
            <rect
              key={item.month}
              className={`band${active === index ? ' active' : ''}`}
              x={MARGIN.left + band * index}
              y={MARGIN.top}
              width={Math.max(band, 0)}
              height={HEIGHT - MARGIN.top}
              onPointerEnter={() => setActive(index)}
              onClick={() => onSelect(item.month)}
            />
          ))}
        </svg>
        {point && (
          <Tooltip
            x={center(active!)}
            y={MARGIN.top}
            width={width}
            title={formatMonth(point.month)}
            rows={[
              { label: 'envies', value: money.format(point.envies, true), series: 'series-2' },
              { label: 'besoins', value: money.format(point.besoins, true), series: 'series-1' },
              { label: 'au total', value: money.format(point.total, true) },
              ...(budget > 0 ? [{ label: 'budget', value: money.format(budget, true) }] : []),
            ]}
          />
        )}
      </div>
    </ChartCard>
  )
}
