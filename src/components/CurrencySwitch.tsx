import { ChevronDown } from 'lucide-react'
import { useId } from 'react'
import { USUAL } from '../domain/currencies'
import { symbolOf } from '../domain/money'
import type { Currency } from '../domain/types'
import { CurrencyOptions } from './CurrencyOptions'

interface Props {
  label: string
  value: Currency
  onChange: (value: Currency) => void
}

/** Livre et euro en un clic, toutes les autres devises dans la liste. */
export function CurrencySwitch({ label, value, onChange }: Props) {
  const name = useId()
  const shown = USUAL.includes(value) ? USUAL : [...USUAL, value]
  return (
    <span className="switch">
      <span className="switch-usual" role="radiogroup" aria-label={label}>
        {shown.map((currency) => (
          <label key={currency}>
            <input type="radio" name={name} checked={value === currency} onChange={() => onChange(currency)} />
            <span>{symbolOf(currency)}</span>
          </label>
        ))}
      </span>
      <span className="switch-more" title="Autres devises">
        <ChevronDown size={16} aria-hidden />
        <select aria-label={`${label}, liste complète`} value={value} onChange={(event) => onChange(event.target.value)}>
          <CurrencyOptions />
        </select>
      </span>
    </span>
  )
}
