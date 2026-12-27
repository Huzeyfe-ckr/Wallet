import { CircleAlert, TriangleAlert } from 'lucide-react'
import { budgetLevel, type Amounts } from '../domain/budget'
import { CATEGORIES } from '../domain/categories'
import { useMoney } from '../state/useMoney'
import { CategoryIcon } from './CategoryIcon'
import { Meter } from './Meter'

/** Dépensé et reste par catégorie. Les montants sont dans la devise affichée. */
export function CategoryBudgets({ spent, budget }: { spent: Amounts; budget: Amounts }) {
  const money = useMoney()
  const rows = CATEGORIES.filter(({ id }) => budget[id] || spent[id])

  return (
    <ul className="list card">
      {rows.map(({ id, label }) => {
        const used = spent[id] ?? 0
        const limit = budget[id] ?? 0
        const level = budgetLevel(id, used, limit)
        const left = limit - used
        return (
          <li key={id} className="budget-row">
            <span className="list-icon">
              <CategoryIcon id={id} />
            </span>
            <p className="budget-line">
              <strong>{label}</strong>
              <span>{money.format(used, true)}</span>
            </p>
            <Meter label={`Budget ${label}`} value={used} max={limit} level={level} />
            <p className="budget-line muted">
              <span className="level" data-level={level}>
                {level === 'proche' && <TriangleAlert size={14} aria-hidden />}
                {level === 'atteint' && <CircleAlert size={14} aria-hidden />}
                {limit === 0
                  ? 'Hors budget'
                  : left < 0
                    ? `Dépassé de ${money.format(-left, true)}`
                    : left === 0
                      ? 'Budget atteint'
                      : `Reste ${money.format(left, true)}`}
              </span>
              {limit > 0 && <span>sur {money.format(limit, true)}</span>}
            </p>
          </li>
        )
      })}
    </ul>
  )
}
