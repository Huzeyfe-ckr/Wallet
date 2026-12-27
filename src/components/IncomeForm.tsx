import { useId, useState, type FormEvent } from 'react'
import { todayISO } from '../domain/dates'
import { formatInput, parseAmount } from '../domain/money'
import type { Currency, Income, Rates } from '../domain/types'
import { AmountField } from './AmountField'

interface Props {
  rates: Rates
  initial?: Income
  onSubmit: (income: Omit<Income, 'id'>) => void
  onCancel: () => void
  onDelete?: () => void
}

export function IncomeForm({ rates: today, initial, onSubmit, onCancel, onDelete }: Props) {
  const id = useId()
  const rates = initial ? { ...today, ...initial.rates } : today
  const [amount, setAmount] = useState(initial ? formatInput(initial.amount) : '')
  const [currency, setCurrency] = useState<Currency>(initial?.currency ?? 'EUR')
  const [date, setDate] = useState(initial?.date ?? todayISO())
  const [label, setLabel] = useState(initial?.label ?? '')
  const [submitted, setSubmitted] = useState(false)
  const parsed = parseAmount(amount)

  function submit(event: FormEvent) {
    event.preventDefault()
    setSubmitted(true)
    if (parsed === null || !date) return
    onSubmit({ amount: parsed, currency, rates, date, label: label.trim() })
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
      <div className="field-row">
        <div className="field">
          <label htmlFor={`${id}-label`}>Origine</label>
          <input
            id={`${id}-label`}
            maxLength={60}
            placeholder="Gratification, bourse…"
            value={label}
            onChange={(event) => setLabel(event.target.value)}
          />
        </div>
        <div className="field">
          <label htmlFor={`${id}-date`}>Date reçue ou prévue</label>
          <input id={`${id}-date`} type="date" value={date} onChange={(event) => setDate(event.target.value)} />
          {submitted && !date && (
            <p className="error" role="alert">
              Choisis une date.
            </p>
          )}
        </div>
      </div>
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
