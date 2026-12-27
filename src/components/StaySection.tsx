import { Banknote } from 'lucide-react'
import { useState } from 'react'
import { formatShortDate } from '../domain/dates'
import { formatMoney, freezeRates } from '../domain/money'
import type { Income } from '../domain/types'
import { useApp } from '../state/AppState'
import { useMoney } from '../state/useMoney'
import { useUI } from '../state/UIState'
import { Dialog } from './Dialog'
import { IncomeForm } from './IncomeForm'
import { StayForm } from './StayForm'

/** Dates du séjour et rentrées d'argent. */
export function StaySection() {
  const { data, dispatch, rates, today } = useApp()
  const { notify } = useUI()
  const money = useMoney()
  const [form, setForm] = useState<{ income?: Income } | null>(null)
  const incomes = data.incomes.toSorted((a, b) => b.date.localeCompare(a.date))
  const edited = form?.income

  return (
    <>
      <section className="card stack">
        <h2>Dates du séjour</h2>
        <StayForm
          stay={data.stay}
          onSubmit={(stay) => {
            dispatch({ type: 'stay/set', stay })
            notify({ message: 'Dates enregistrées' })
          }}
        />
      </section>

      <section className="card stack">
        <div className="section-header">
          <h2>Rentrées d’argent</h2>
          <button type="button" className="button" onClick={() => setForm({})}>
            Ajouter
          </button>
        </div>
        {incomes.length === 0 ? (
          <p className="muted">
            Ajoute tes économies de départ, ta gratification, ta bourse. L’app en tire ton solde et ce que tu peux
            dépenser par jour jusqu’au retour.
          </p>
        ) : (
          <ul className="list">
            {incomes.map((income) => (
              <li key={income.id}>
                <button type="button" className="list-row" onClick={() => setForm({ income })}>
                  <span className="list-icon">
                    <Banknote size={20} strokeWidth={1.75} aria-hidden />
                  </span>
                  <span className="list-main">
                    <strong>{income.label || 'Rentrée d’argent'}</strong>
                    <span className="muted">
                      {income.date > today && 'prévue le '}
                      {formatShortDate(income.date)}
                    </span>
                  </span>
                  <span className="list-amount">
                    {money.format(money.value(income))}
                    {income.currency !== money.currency && (
                      <span className="muted">{formatMoney(income.amount, income.currency)}</span>
                    )}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      {form && (
        <Dialog title={edited ? 'Modifier la rentrée' : 'Nouvelle rentrée d’argent'} onClose={() => setForm(null)}>
          <IncomeForm
            rates={rates}
            initial={edited}
            onCancel={() => setForm(null)}
            onSubmit={(draft) => {
              const frozen = freezeRates(draft.rates, draft.currency, data.budget.currency)
              dispatch({
                type: 'income/save',
                income: { ...draft, rates: frozen, id: edited?.id ?? crypto.randomUUID() },
              })
              notify({ message: 'Rentrée enregistrée' })
              setForm(null)
            }}
            onDelete={
              edited &&
              (() => {
                dispatch({ type: 'income/remove', id: edited.id })
                notify({
                  message: 'Rentrée supprimée',
                  undo: () => dispatch({ type: 'income/save', income: edited }),
                })
                setForm(null)
              })
            }
          />
        </Dialog>
      )}
    </>
  )
}
