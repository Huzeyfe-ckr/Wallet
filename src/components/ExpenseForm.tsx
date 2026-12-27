import { useId, useState, type FormEvent } from 'react'
import { CATEGORIES } from '../domain/categories'
import { todayISO } from '../domain/dates'
import { convert, formatInput, formatMoney, formatRate, parseAmount } from '../domain/money'
import type { CategoryId, Currency, Expense } from '../domain/types'
import { CategoryIcon } from './CategoryIcon'
import { CurrencySwitch } from './CurrencySwitch'

export type ExpenseDraft = Omit<Expense, 'id'>

interface Errors {
  amount?: string
  category?: string
  date?: string
}

interface Props {
  /** Taux du jour, figé dans la dépense à l'enregistrement. */
  rate: number
  /** Dépense à modifier ; elle garde son taux d'origine. */
  initial?: Expense
  onSubmit: (draft: ExpenseDraft) => void
  onCancel?: () => void
  onDelete?: () => void
}

export function ExpenseForm({ rate: currentRate, initial, onSubmit, onCancel, onDelete }: Props) {
  const id = useId()
  const rate = initial?.rate ?? currentRate
  const [amount, setAmount] = useState(initial ? formatInput(initial.amount) : '')
  const [currency, setCurrency] = useState<Currency>(initial?.currency ?? 'TRY')
  const [category, setCategory] = useState<CategoryId | null>(initial?.category ?? null)
  const [date, setDate] = useState(initial?.date ?? todayISO())
  const [note, setNote] = useState(initial?.note ?? '')
  const [errors, setErrors] = useState<Errors>({})

  const other: Currency = currency === 'TRY' ? 'EUR' : 'TRY'
  const preview = parseAmount(amount)

  function submit(event: FormEvent) {
    event.preventDefault()
    const parsed = parseAmount(amount)
    const found: Errors = {}
    if (parsed === null) found.amount = 'Entre un montant supérieur à zéro, par exemple 120 ou 85,50.'
    if (!category) found.category = 'Choisis une catégorie.'
    if (!date) found.date = 'Choisis une date.'
    setErrors(found)
    if (parsed === null || !category || !date) return
    onSubmit({ amount: parsed, currency, rate, category, date, note: note.trim() })
  }

  return (
    <form className="form" onSubmit={submit} noValidate>
      <div className="field">
        <label htmlFor={`${id}-amount`}>Montant</label>
        <div className="amount">
          <input
            id={`${id}-amount`}
            inputMode="decimal"
            autoComplete="off"
            data-autofocus
            placeholder="0,00"
            value={amount}
            onChange={(event) => setAmount(event.target.value)}
            aria-invalid={Boolean(errors.amount)}
            aria-describedby={errors.amount ? `${id}-amount-error` : undefined}
          />
          <CurrencySwitch label="Devise de la dépense" value={currency} onChange={setCurrency} />
        </div>
        <p className="muted">
          {preview === null
            ? formatRate(rate)
            : `Soit ${formatMoney(convert(preview, currency, other, rate), other)} (${formatRate(rate)})`}
        </p>
        {errors.amount && (
          <p className="error" id={`${id}-amount-error`} role="alert">
            {errors.amount}
          </p>
        )}
      </div>

      <fieldset className="field">
        <legend>Catégorie</legend>
        <div className="category-grid">
          {CATEGORIES.map((item) => (
            <label key={item.id} className="category-choice" title={item.hint}>
              <input
                type="radio"
                name={`${id}-category`}
                value={item.id}
                checked={category === item.id}
                onChange={() => setCategory(item.id)}
              />
              <CategoryIcon id={item.id} />
              <span>{item.label}</span>
            </label>
          ))}
        </div>
        {errors.category && (
          <p className="error" role="alert">
            {errors.category}
          </p>
        )}
      </fieldset>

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
