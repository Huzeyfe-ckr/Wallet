import { useId } from 'react'
import type { Currency } from '../domain/types'

const OPTIONS: { value: Currency; symbol: string }[] = [
  { value: 'TRY', symbol: '₺' },
  { value: 'EUR', symbol: '€' },
]

interface Props {
  label: string
  value: Currency
  onChange: (value: Currency) => void
}

export function CurrencySwitch({ label, value, onChange }: Props) {
  const name = useId()
  return (
    <span className="switch" role="radiogroup" aria-label={label}>
      {OPTIONS.map((option) => (
        <label key={option.value}>
          <input
            type="radio"
            name={name}
            checked={value === option.value}
            onChange={() => onChange(option.value)}
          />
          <span>{option.symbol}</span>
        </label>
      ))}
    </span>
  )
}
