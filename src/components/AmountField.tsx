import { useId } from 'react'
import { convert, formatMoney, formatRate, parseAmount } from '../domain/money'
import type { Currency } from '../domain/types'
import { CurrencySwitch } from './CurrencySwitch'

export const AMOUNT_ERROR = 'Entre un montant supérieur à zéro, par exemple 120 ou 85,50.'

interface Props {
  value: string
  currency: Currency
  rate: number
  error: boolean
  onChange: (value: string) => void
  onCurrencyChange: (currency: Currency) => void
}

/** Montant et devise, avec la conversion en direct. */
export function AmountField({ value, currency, rate, error, onChange, onCurrencyChange }: Props) {
  const id = useId()
  const other: Currency = currency === 'TRY' ? 'EUR' : 'TRY'
  const amount = parseAmount(value)

  return (
    <div className="field">
      <label htmlFor={id}>Montant</label>
      <div className="amount">
        <input
          id={id}
          data-autofocus
          inputMode="decimal"
          autoComplete="off"
          placeholder="0,00"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          aria-invalid={error}
          aria-describedby={error ? `${id}-error` : undefined}
        />
        <CurrencySwitch label="Devise du montant" value={currency} onChange={onCurrencyChange} />
      </div>
      <p className="muted">
        {amount === null
          ? formatRate(rate)
          : `Soit ${formatMoney(convert(amount, currency, other, rate), other)} (${formatRate(rate)})`}
      </p>
      {error && (
        <p className="error" id={`${id}-error`} role="alert">
          {AMOUNT_ERROR}
        </p>
      )}
    </div>
  )
}
