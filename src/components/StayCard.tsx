import { useMemo } from 'react'
import { formatShortDate } from '../domain/dates'
import { stayOutlook } from '../domain/stay'
import type { Stay } from '../domain/types'
import { useApp } from '../state/AppState'
import { useMoney } from '../state/useMoney'

/** Le séjour entier : solde, temps restant, rythme à tenir. */
export function StayCard({ stay }: { stay: Stay }) {
  const { data, today } = useApp()
  const money = useMoney()
  const { expenses, incomes, settings } = data
  const outlook = useMemo(
    () => stayOutlook({ expenses, incomes, stay, today, currency: money.currency, rate: settings.rate }),
    [expenses, incomes, stay, today, money.currency, settings.rate],
  )
  const elapsed = outlook.totalDays - outlook.daysLeft

  return (
    <section className="card stack">
      <div className="section-header">
        <h2>Jusqu’au retour</h2>
        <span className="muted">
          {outlook.phase === 'avant' && `départ le ${formatShortDate(stay.start)}`}
          {outlook.phase === 'pendant' && `retour le ${formatShortDate(stay.end)}`}
          {outlook.phase === 'fini' && `séjour terminé le ${formatShortDate(stay.end)}`}
        </span>
      </div>
      <div
        className="meter"
        role="meter"
        aria-label="Séjour écoulé"
        aria-valuemin={0}
        aria-valuemax={outlook.totalDays}
        aria-valuenow={elapsed}
        aria-valuetext={`${elapsed} jours sur ${outlook.totalDays}`}
      >
        <span style={{ width: `${(elapsed / outlook.totalDays) * 100}%` }} />
      </div>
      <dl className="tiles flat">
        <div>
          <dt>Solde</dt>
          <dd>
            <span className="value">{money.format(outlook.balance, true)}</span>{' '}
            {outlook.upcoming > 0 && <span className="muted">+ {money.format(outlook.upcoming, true)} attendus</span>}
          </dd>
        </div>
        <div>
          <dt>{outlook.phase === 'avant' ? 'Durée du séjour' : 'Jours restants'}</dt>
          <dd className="value">{outlook.daysLeft}</dd>
        </div>
        <div>
          <dt>Par jour, tout compris</dt>
          <dd className="value">{outlook.perDay === null ? '–' : money.format(outlook.perDay, true)}</dd>
        </div>
      </dl>
      {incomes.length === 0 && (
        <p className="muted">
          Le solde part de zéro : <a href="#/budget">note tes rentrées d’argent</a> pour qu’il soit juste.
        </p>
      )}
    </section>
  )
}
