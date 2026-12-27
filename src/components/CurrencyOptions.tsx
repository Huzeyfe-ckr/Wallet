import { CURRENCY_GROUPS, currencyName } from '../domain/currencies'
import type { Currency } from '../domain/types'

/** Contenu d'une liste déroulante de devises. */
export function CurrencyOptions({ without }: { without?: Currency }) {
  return CURRENCY_GROUPS.map(({ label, currencies }) => (
    <optgroup key={label} label={label}>
      {currencies
        .filter((currency) => currency !== without)
        .map((currency) => (
          <option key={currency} value={currency}>
            {currencyName(currency)} ({currency})
          </option>
        ))}
    </optgroup>
  ))
}
