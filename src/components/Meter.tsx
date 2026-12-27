import type { BudgetLevel } from '../domain/budget'

interface Props {
  label: string
  value: number
  max: number
  level: BudgetLevel
}

export function Meter({ label, value, max, level }: Props) {
  const percent = max > 0 ? Math.round((value / max) * 100) : value > 0 ? 100 : 0
  return (
    <div
      className="meter"
      data-level={level}
      role="meter"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.min(percent, 100)}
      aria-valuetext={`${percent} %`}
    >
      <span style={{ width: `${Math.min(percent, 100)}%` }} />
    </div>
  )
}
