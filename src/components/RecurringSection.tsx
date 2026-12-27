import { useState } from 'react'
import { getCategory } from '../domain/categories'
import { formatShortDate } from '../domain/dates'
import { formatMoney } from '../domain/money'
import { nextOccurrence } from '../domain/recurring'
import type { Recurring } from '../domain/types'
import { useApp } from '../state/AppState'
import { useMoney } from '../state/useMoney'
import { useUI } from '../state/UIState'
import { CategoryIcon } from './CategoryIcon'
import { Dialog } from './Dialog'
import { RecurringForm } from './RecurringForm'

/** Loyer, factures, abonnements : tout ce qui revient chaque mois. */
export function RecurringSection() {
  const { data, dispatch, categories, rates } = useApp()
  const { notify } = useUI()
  const money = useMoney()
  const [form, setForm] = useState<{ item?: Recurring } | null>(null)
  const edited = form?.item
  const items = data.recurring.toSorted((a, b) => a.start.slice(8).localeCompare(b.start.slice(8)))

  return (
    <section className="card stack">
      <div className="section-header">
        <h2>Dépenses fixes</h2>
        <button type="button" className="button" onClick={() => setForm({})}>
          Ajouter
        </button>
      </div>
      {items.length === 0 ? (
        <p className="muted">Loyer, internet, abonnements : note-les une fois, l’app les ajoute chaque mois.</p>
      ) : (
        <ul className="list">
          {items.map((item) => {
            const category = getCategory(item.category, categories)
            const next = nextOccurrence(item, data.stay)
            return (
              <li key={item.id}>
                <button type="button" className="list-row" onClick={() => setForm({ item })}>
                  <span className="list-icon">
                    <CategoryIcon category={category} />
                  </span>
                  <span className="list-main">
                    <strong>{item.note || category.label}</strong>
                    <span className="muted">
                      {next ? `prochaine le ${formatShortDate(next)}` : 'plus d’échéance avant le retour'}
                    </span>
                  </span>
                  <span className="list-amount">
                    {money.format(money.fromToday(item.amount, item.currency))}
                    {item.currency !== money.currency && (
                      <span className="muted">{formatMoney(item.amount, item.currency)}</span>
                    )}
                  </span>
                </button>
              </li>
            )
          })}
        </ul>
      )}

      {form && (
        <Dialog title={edited ? 'Modifier la dépense fixe' : 'Nouvelle dépense fixe'} onClose={() => setForm(null)}>
          <RecurringForm
            rates={rates}
            initial={edited}
            onCancel={() => setForm(null)}
            onSubmit={(draft) => {
              dispatch({
                type: 'recurring/save',
                recurring: { ...draft, id: edited?.id ?? crypto.randomUUID(), lastMonth: edited?.lastMonth ?? null },
              })
              notify({ message: 'Dépense fixe enregistrée' })
              setForm(null)
            }}
            onDelete={
              edited &&
              (() => {
                dispatch({ type: 'recurring/remove', id: edited.id })
                notify({
                  message: 'Dépense fixe supprimée',
                  undo: () => dispatch({ type: 'recurring/save', recurring: edited }),
                })
                setForm(null)
              })
            }
          />
        </Dialog>
      )}
    </section>
  )
}
