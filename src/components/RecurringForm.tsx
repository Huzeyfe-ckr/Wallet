import { useId, useState, type FormEvent } from 'react'
import { todayISO } from '../domain/dates'
import { formatInput, parseAmount } from '../domain/money'
import type { CategoryId, Currency, Rates, Recurring } from '../domain/types'
import { AmountField } from './AmountField'
import { CategoryPicker } from './CategoryPicker'

interface Props {
  rates: Rates
  initial?: Recurring
  onSubmit: (recurring: Omit<Recurring, 'id' | 'lastMonth'>) => void
  onCancel: () => void
  onDelete?: () => void
}

export function RecurringForm({ rates, initial, onSubmit, onCancel, onDelete }: Props) {
  const id = useId()
  const [amount, setAmount] = useState(initial ? formatInput(initial.amount) : '')
  const [currency, setCurrency] = useState<Currency>(initial?.currency ?? 'TRY')
  const [category, setCategory] = useState<CategoryId | null>(initial?.category ?? null)
  const [note, setNote] = useState(initial?.note ?? '')
  const [start, setStart] = useState(initial?.start ?? todayISO())
  const [submitted, setSubmitted] = useState(false)
  const parsed = parseAmount(amount)

  function submit(event: FormEvent) {
    event.preventDefault()
    setSubmitted(true)
    if (parsed === null || !category || !start) return
    onSubmit({ amount: parsed, currency, category, note: note.trim(), start })
  }

  return (
    <form className="form" onSubmit={submit} noValidate>
      <AmountField
        value={amount}
        currency={currency}
        rates={rates}
        error={submitted && parsed === null}
        onChange={setAmount}
        onCurrencyChange={setCurrency}
      />
      <CategoryPicker value={category} error={submitted && !category} onChange={setCategory} />
      <div className="field-row">
        <div className="field">
          <label htmlFor={`${id}-start`}>Première échéance</label>
          <input id={`${id}-start`} type="date" value={start} onChange={(event) => setStart(event.target.value)} />
          {submitted && !start && (
            <p className="error" role="alert">
              Choisis une date.
            </p>
          )}
        </div>
        <div className="field">
          <label htmlFor={`${id}-note`}>Nom</label>
          <input
            id={`${id}-note`}
            maxLength={80}
            placeholder="Loyer, forfait mobile…"
            value={note}
            onChange={(event) => setNote(event.target.value)}
          />
        </div>
      </div>
      <p className="muted">
        {initial
          ? 'Les changements s’appliquent aux prochaines échéances.'
          : 'La dépense s’ajoute seule, le même jour chaque mois. Les échéances déjà passées sont ajoutées tout de suite.'}
      </p>
      <div className="form-actions">
        {onDelete && (
          <button type="button" className="button danger" onClick={onDelete}>
            Supprimer
          </button>
        )}
        <button type="button" className="button" onClick={onCancel}>
          Annuler
        </button>
        <button type="submit" className="button primary">
          Enregistrer
        </button>
      </div>
    </form>
  )
}
