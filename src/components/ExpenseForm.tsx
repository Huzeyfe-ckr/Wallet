import { useId, useState, type FormEvent } from 'react'
import { todayISO } from '../domain/dates'
import { formatInput, parseAmount } from '../domain/money'
import type { CategoryId, Currency, Expense, Rates } from '../domain/types'
import { AmountField } from './AmountField'
import { CategoryPicker } from './CategoryPicker'

export type ExpenseDraft = Omit<Expense, 'id'>

/** Montant déjà connu, par exemple depuis le convertisseur. */
export type Prefill = Pick<Expense, 'amount' | 'currency'>

interface Errors {
  amount?: boolean
  category?: boolean
  date?: string
}

interface Props {
  /** Taux du jour, figés dans la dépense à l'enregistrement. */
  rates: Rates
  /** Dépense à modifier ; elle garde ses taux d'origine. */
  initial?: Expense
  prefill?: Prefill
  onSubmit: (draft: ExpenseDraft) => void
  onCancel?: () => void
  onDelete?: () => void
}

export function ExpenseForm({ rates: today, initial, prefill, onSubmit, onCancel, onDelete }: Props) {
  const id = useId()
  const known = initial ?? prefill
  const rates = initial ? { ...today, ...initial.rates } : today
  const [amount, setAmount] = useState(known ? formatInput(known.amount) : '')
  const [currency, setCurrency] = useState<Currency>(known?.currency ?? 'TRY')
  const [category, setCategory] = useState<CategoryId | null>(initial?.category ?? null)
  const [date, setDate] = useState(initial?.date ?? todayISO())
  const [note, setNote] = useState(initial?.note ?? '')
  const [errors, setErrors] = useState<Errors>({})

  function submit(event: FormEvent) {
    event.preventDefault()
    const parsed = parseAmount(amount)
    const found: Errors = {}
    if (parsed === null) found.amount = true
    if (!category) found.category = true
    if (!date) found.date = 'Choisis une date.'
    setErrors(found)
    if (parsed === null || !category || !date) return
    onSubmit({ amount: parsed, currency, rates, category, date, note: note.trim() })
  }

  return (
    <form className="form" onSubmit={submit} noValidate>
      <AmountField
        value={amount}
        currency={currency}
        rates={rates}
        error={Boolean(errors.amount)}
        onChange={setAmount}
        onCurrencyChange={setCurrency}
      />

      <CategoryPicker value={category} error={Boolean(errors.category)} onChange={setCategory} />

      <div className="field-row">
        <div className="field">
          <label htmlFor={`${id}-date`}>Date</label>
          <input id={`${id}-date`} type="date" value={date} onChange={(event) => setDate(event.target.value)} />
          {errors.date && (
            <p className="error" role="alert">
              {errors.date}
            </p>
          )}
        </div>
        <div className="field">
          <label htmlFor={`${id}-note`}>Note (facultatif)</label>
          <input
            id={`${id}-note`}
            maxLength={80}
            placeholder="Migros, déjeuner…"
            value={note}
            onChange={(event) => setNote(event.target.value)}
          />
        </div>
      </div>

      <div className="form-actions">
        {onDelete && (
          <button type="button" className="button danger" onClick={onDelete}>
            Supprimer
          </button>
        )}
        {onCancel && (
          <button type="button" className="button" onClick={onCancel}>
            Annuler
          </button>
        )}
        <button type="submit" className="button primary">
          {initial ? 'Enregistrer' : 'Enregistrer la dépense'}
        </button>
      </div>
    </form>
  )
}
