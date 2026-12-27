import { useMemo, useState, type KeyboardEvent } from 'react'
import { addDays, firstDay, formatDay, formatMonth, weekdayOf } from '../domain/dates'
import { dailyTotals, withoutFixed } from '../domain/series'
import type { MonthKey } from '../domain/types'
import { useApp } from '../state/AppState'
import { useMoney } from '../state/useMoney'
import { ChartCard } from './ChartCard'

const WEEKDAYS = ['lun.', 'mar.', 'mer.', 'jeu.', 'ven.', 'sam.', 'dim.']
const LEVELS = [1, 2, 3, 4, 5]
const KEYS: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }

export function CalendarChart({ month }: { month: MonthKey }) {
  const { data, today } = useApp()
  const money = useMoney()
  const [active, setActive] = useState<number | null>(null)
  const totals = useMemo(
    () => dailyTotals(withoutFixed(data.expenses), month, money.currency),
    [data.expenses, month, money.currency],
  )

  const first = firstDay(month)
  const highest = Math.max(...totals)
  const level = (amount: number) => (amount === 0 ? 0 : Math.max(1, Math.ceil((amount / highest) * LEVELS.length)))
  const shown = active ?? (highest > 0 ? totals.indexOf(highest) : null)

  function onKeyDown(event: KeyboardEvent) {
    const offset = KEYS[event.key]
    if (!offset) return
    event.preventDefault()
    setActive((index) => Math.min(totals.length - 1, Math.max(0, (index ?? 0) + offset)))
  }

  return (
    <ChartCard
      half
      title="Jour par jour"
      subtitle="Dépenses courantes, sans le logement ni les factures"
      table={{
        columns: ['Jour', 'Dépensé'],
        rows: totals.map((amount, index) => [formatDay(addDays(first, index)), money.format(amount)]),
      }}
    >
      <div
        className="calendar"
        role="group"
        aria-label={`Calendrier de ${formatMonth(month)}, plus intense quand la dépense est forte. Flèches pour lire chaque jour.`}
        tabIndex={0}
        onKeyDown={onKeyDown}
        onBlur={() => setActive(null)}
        onPointerLeave={() => setActive(null)}
      >
        {WEEKDAYS.map((name) => (
          <span key={name} className="calendar-head">
            {name}
          </span>
        ))}
        {totals.map((amount, index) => {
          const date = addDays(first, index)
          const classes = ['day', `heat-${level(amount)}`]
          if (date > today) classes.push('future')
          if (active === index) classes.push('active')
          return (
            <span
              key={date}
              className={classes.join(' ')}
              style={index === 0 ? { gridColumnStart: weekdayOf(date) + 1 } : undefined}
              onPointerEnter={() => setActive(index)}
              onPointerDown={() => setActive(index)}
            >
              {index + 1}
            </span>
          )
        })}
      </div>
      <p role="status">
        {shown !== null && (
          <>
            <strong>{money.format(totals[shown]!, true)}</strong>{' '}
            <span className="muted">
              {formatDay(addDays(first, shown))}
              {active === null && ', le jour le plus cher'}
            </span>
          </>
        )}
      </p>
      <p className="heat-scale" aria-hidden>
        <span>0</span>
        {LEVELS.map((index) => (
          <i key={index} className={`heat-${index}`} />
        ))}
        <span>{money.format(highest, true)}</span>
      </p>
    </ChartCard>
  )
}
