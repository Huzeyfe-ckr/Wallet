import { useId } from 'react'
import { convert, formatMoney, formatRate, parseAmount } from '../domain/money'
import type { Currency, Rates } from '../domain/types'
import { CurrencySwitch } from './CurrencySwitch'

export const AMOUNT_ERROR = 'Entre un montant supérieur à zéro, par exemple 120 ou 85,50.'

interface Props {
  value: string
  currency: Currency
  rates: Rates
  error: boolean
  onChange: (value: string) => void
  onCurrencyChange: (currency: Currency) => void
}

/** Montant et devise, avec la conversion en direct. */
export function AmountField({ value, currency, rates, error, onChange, onCurrencyChange }: Props) {
  const id = useId()
  const other = currency === 'EUR' ? 'TRY' : 'EUR'
  const rate = currency === 'EUR' ? formatRate('EUR', other, rates) : formatRate('EUR', currency, rates)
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
          ? rate
          : `Soit ${formatMoney(convert(amount, currency, other, rates), other)} (${rate})`}
      </p>
      {error && (
        <p className="error" id={`${id}-error`} role="alert">
          {AMOUNT_ERROR}
        </p>
      )}
    </div>
  )
}
