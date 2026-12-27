import { useMemo, useState, type KeyboardEvent, type PointerEvent } from 'react'
import { addMonths, formatMonth, formatShortDate, monthOf } from '../domain/dates'
import { cumulative } from '../domain/series'
import type { MonthKey } from '../domain/types'
import { useApp } from '../state/AppState'
import { useMoney } from '../state/useMoney'
import { ChartCard } from './ChartCard'
import { linear, niceTicks } from './scale'
import { Tooltip, type TooltipRow } from './Tooltip'
import { useWidth } from './useWidth'

const HEIGHT = 260
const MARGIN = { top: 22, right: 12, bottom: 28, left: 56 }

export function CumulativeChart({ month, budget }: { month: MonthKey; budget: number }) {
  const { data, today } = useApp()
  const money = useMoney()
  const [ref, width] = useWidth()
  const [active, setActive] = useState<number | null>(null)

  const points = useMemo(
    () => cumulative(data.expenses, month, today, money.currency),
    [data.expenses, month, today, money.currency],
  )
  const known = points.filter((point) => point.current !== null)
  const last = known.at(-1)
  const hasPrevious = points.at(-1)!.previous > 0
  const monthName = formatMonth(month).split(' ')[0]!
  const previousName = formatMonth(addMonths(month, -1)).split(' ')[0]!

  const highest = Math.max(budget, last?.current ?? 0, points.at(-1)!.previous)
  const ticks = niceTicks(highest / 100).map((tick) => tick * 100)
  const x = linear([1, points.length], [MARGIN.left, width - MARGIN.right])
  const y = linear([0, ticks.at(-1) || 1], [HEIGHT - MARGIN.bottom, MARGIN.top])
  const line = (values: [number, number][]) => values.map(([px, py], index) => `${index ? 'L' : 'M'}${px},${py}`).join('')

  const currentLine = line(known.map((point) => [x(point.day), y(point.current!)]))
  const previousLine = line(points.map((point) => [x(point.day), y(point.previous)]))
  const point = active === null ? null : points[active]

  function move(event: PointerEvent<SVGSVGElement>) {
    const box = event.currentTarget.getBoundingClientRect()
    const ratio = (event.clientX - box.left - MARGIN.left) / (width - MARGIN.left - MARGIN.right)
    setActive(Math.min(points.length - 1, Math.max(0, Math.round(ratio * (points.length - 1)))))
  }

  function step(event: KeyboardEvent) {
    const offset = { ArrowLeft: -1, ArrowRight: 1 }[event.key]
    if (!offset) return
    event.preventDefault()
    setActive((index) => Math.min(points.length - 1, Math.max(0, (index ?? 0) + offset)))
  }

  const rows: TooltipRow[] = []
  if (point) {
    if (point.current !== null) rows.push({ label: monthName, value: money.format(point.current, true), series: 'series-1' })
    if (hasPrevious) rows.push({ label: previousName, value: money.format(point.previous, true), series: 'series-muted' })
    if (budget > 0) rows.push({ label: 'budget', value: money.format(budget, true) })
  }

  const isCurrent = month === monthOf(today)
  const subtitle = last
    ? `${money.format(last.current!, true)} ${isCurrent ? 'à ce jour' : 'sur le mois'}${budget > 0 ? `, pour un budget de ${money.format(budget, true)}` : ''}`
    : 'Ce mois n’a pas commencé'

  return (
    <ChartCard
      title="Dépenses cumulées"
      subtitle={subtitle}
      table={{
        columns: ['Jour', monthName, previousName, 'Budget'],
        rows: points.map((item) => [
          formatShortDate(item.date),
          item.current === null ? '–' : money.format(item.current),
          money.format(item.previous),
          budget > 0 ? money.format(budget) : '–',
        ]),
      }}
    >
      {hasPrevious && (
        <ul className="legend">
          <li>
            <span className="key series-1" /> {monthName}
          </li>
          <li>
            <span className="key series-muted" /> {previousName}
          </li>
        </ul>
      )}
      <div className="chart" ref={ref}>
        <svg
          width={width}
          height={HEIGHT}
          role="img"
          aria-label={`Dépenses cumulées de ${formatMonth(month)}. ${subtitle}. Flèches gauche et droite pour lire chaque jour.`}
          tabIndex={0}
          onPointerMove={move}
          onPointerDown={move}
          onPointerLeave={() => setActive(null)}
          onKeyDown={step}
          onFocus={() => setActive((index) => index ?? (last ? last.day - 1 : 0))}
          onBlur={() => setActive(null)}
        >
          {ticks.map((tick) => (
            <g key={tick}>
              <line className={tick === 0 ? 'axis' : 'grid'} x1={MARGIN.left} x2={width - MARGIN.right} y1={y(tick)} y2={y(tick)} />
              <text className="tick" x={MARGIN.left - 8} y={y(tick)} dy="0.32em" textAnchor="end">
                {money.format(tick, true)}
              </text>
            </g>
          ))}
          {points
            .filter(({ day }) => day === 1 || (day % 5 === 0 && day < points.length - 1) || day === points.length)
            .map(({ day }) => (
              <text key={day} className="tick" x={x(day)} y={HEIGHT - 8} textAnchor="middle">
                {day}
              </text>
            ))}
          {budget > 0 && (
            <>
              <line className="reference" x1={MARGIN.left} x2={width - MARGIN.right} y1={y(budget)} y2={y(budget)} />
              <text className="reference-label" x={MARGIN.left + 4} y={y(budget) - 7}>
                Budget {money.format(budget, true)}
              </text>
            </>
          )}
          {hasPrevious && <path className="line series-muted" d={previousLine} />}
          {last && (
            <>
              <path
                className="area series-1"
                d={`${currentLine}L${x(last.day)},${y(0)}L${x(1)},${y(0)}Z`}
              />
              <path className="line series-1" d={currentLine} />
              <circle className="dot series-1" cx={x(last.day)} cy={y(last.current!)} r={5} />
            </>
          )}
          {point && (
            <>
              <line className="crosshair" x1={x(point.day)} x2={x(point.day)} y1={MARGIN.top} y2={HEIGHT - MARGIN.bottom} />
              {hasPrevious && <circle className="dot series-muted" cx={x(point.day)} cy={y(point.previous)} r={4} />}
              {point.current !== null && <circle className="dot series-1" cx={x(point.day)} cy={y(point.current)} r={5} />}
            </>
          )}
        </svg>
        {point && <Tooltip x={x(point.day)} y={MARGIN.top} width={width} title={formatShortDate(point.date)} rows={rows} />}
      </div>
    </ChartCard>
  )
}
