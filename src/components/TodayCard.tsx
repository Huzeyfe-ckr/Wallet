import { Plus } from 'lucide-react'
import { formatMonth, monthOf } from '../domain/dates'
import { convert, formatMoney } from '../domain/money'
import type { MonthOutlook } from '../domain/outlook'
import { useApp } from '../state/AppState'
import { useMoney } from '../state/useMoney'
import { useUI } from '../state/UIState'

/** Le chiffre qui compte : combien dépenser aujourd'hui. */
interface Props {
  outlook: MonthOutlook
  budget: number
  /** Dépenses fixes encore à payer ce mois-ci. */
  reserved: number
}

export function TodayCard({ outlook, budget, reserved }: Props) {
  const { rates, today } = useApp()
  const money = useMoney()
  const { openExpense } = useUI()
  const month = formatMonth(monthOf(today)).split(' ')[0]
  const other = money.currency === 'EUR' ? 'TRY' : 'EUR'
  const { leftToday, left, projection } = outlook
  const over = left < 0

  return (
    <section className="card today">
      <div>
        <h1 className="card-title">
          {over
            ? 'Budget du mois dépassé de'
            : leftToday < 0
              ? 'Aujourd’hui, tu as dépassé ta part de'
              : 'Aujourd’hui, tu peux dépenser'}
        </h1>
        <p className="hero">{money.format(Math.abs(over ? left : leftToday), true)}</p>
        <p className="muted">
          soit {formatMoney(convert(Math.abs(over ? left : leftToday), money.currency, other, rates), other, true)}
          {', '}
          {outlook.daysLeft === 1
            ? `dernier jour de ${month}`
            : `encore ${outlook.daysLeft} jours en ${month}`}
        </p>
      </div>
      <button type="button" className="button primary" onClick={() => openExpense()}>
        <Plus size={18} aria-hidden /> Ajouter une dépense
      </button>
      <dl className="tiles">
        <div>
          <dt>Dépensé ce mois</dt>
          <dd>
            <span className="value">{money.format(outlook.spent, true)}</span>{' '}
            <span className="muted">sur {money.format(budget, true)}</span>
          </dd>
        </div>
        <div>
          <dt>Reste du mois</dt>
          <dd>
            <span className="value">{money.format(left, true)}</span>{' '}
            {reserved > 0 && <span className="muted">dont {money.format(reserved, true)} réservés</span>}
          </dd>
        </div>
        <div>
          <dt>Prévision fin {month}</dt>
          <dd>
            {projection === null ? (
              <span className="muted">à partir du 5 du mois</span>
            ) : (
              <span className="value">{money.format(projection, true)}</span>
            )}
          </dd>
        </div>
      </dl>
    </section>
  )
}
