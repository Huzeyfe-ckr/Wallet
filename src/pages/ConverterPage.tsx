import { ArrowUpDown } from 'lucide-react'
import { useId, useState } from 'react'
import { AMOUNT_ERROR } from '../components/AmountField'
import { CurrencyOptions } from '../components/CurrencyOptions'
import { COMMON, currencyName } from '../domain/currencies'
import { formatShortDate } from '../domain/dates'
import { convert, formatMoney, formatRate, parseAmount } from '../domain/money'
import type { Currency } from '../domain/types'
import { useApp } from '../state/AppState'
import { useUI } from '../state/UIState'

/** Convertit un prix sur le moment, puis le note comme dépense si besoin. */
export function ConverterPage() {
  const id = useId()
  const { data, rates } = useApp()
  const { openExpense } = useUI()
  const [input, setInput] = useState('100')
  const [from, setFrom] = useState<Currency>('EUR')
  const [to, setTo] = useState<Currency>('TRY')
  const amount = parseAmount(input)
  const { bankRates, ratesDate } = data.settings
  const usesBank = Boolean(bankRates[from] || bankRates[to])

  // Choisir la même devise des deux côtés revient à les échanger.
  function chooseFrom(next: Currency) {
    if (next === to) setTo(from)
    setFrom(next)
  }
  function chooseTo(next: Currency) {
    if (next === from) setFrom(to)
    setTo(next)
  }

  return (
    <>
      <header className="page-header">
        <h1>Convertir</h1>
      </header>
      <div className="columns">
        <section className="card form">
          <div className="field">
            <label htmlFor={`${id}-amount`}>Montant</label>
            <div className="amount">
              <input
                id={`${id}-amount`}
                inputMode="decimal"
                autoComplete="off"
                value={input}
                onChange={(event) => setInput(event.target.value)}
                onFocus={(event) => event.target.select()}
                aria-invalid={amount === null}
              />
            </div>
          </div>
          <div className="convert-pair">
            <div className="field">
              <label htmlFor={`${id}-from`}>De</label>
              <select id={`${id}-from`} value={from} onChange={(event) => chooseFrom(event.target.value)}>
                <CurrencyOptions />
              </select>
            </div>
            <button type="button" className="button" onClick={() => chooseFrom(to)} aria-label="Échanger les devises">
              <ArrowUpDown size={20} aria-hidden />
            </button>
            <div className="field">
              <label htmlFor={`${id}-to`}>Vers</label>
              <select id={`${id}-to`} value={to} onChange={(event) => chooseTo(event.target.value)}>
                <CurrencyOptions />
              </select>
            </div>
          </div>
          <div role="status">
            {amount === null ? (
              <p className="error">{AMOUNT_ERROR}</p>
            ) : (
              <>
                <p className="muted">{formatMoney(amount, from)} valent</p>
                <p className="result">{formatMoney(convert(amount, from, to, rates), to)}</p>
              </>
            )}
            <p className="muted">
              {formatRate(from, to, rates)}, {usesBank ? 'taux de ta banque' : `lu en ligne le ${formatShortDate(ratesDate)}`}
            </p>
          </div>
          <div className="button-row">
            <button
              type="button"
              className="button primary"
              disabled={amount === null}
              onClick={() => amount !== null && openExpense(undefined, { amount, currency: from })}
            >
              Noter {amount === null ? 'ce montant' : formatMoney(amount, from)} en dépense
            </button>
          </div>
        </section>

        <section className="card stack">
          <h2>{amount === null ? 'Autres devises' : `${formatMoney(amount, from)} ailleurs`}</h2>
          <ul className="list">
            {COMMON.filter((currency) => currency !== from).map((currency) => (
              <li key={currency}>
                <button type="button" className="list-row" onClick={() => setTo(currency)} aria-pressed={currency === to}>
                  <span className="list-main">
                    <strong>{currencyName(currency)}</strong>
                    <span className="muted">{currency}</span>
                  </span>
                  <span className="list-amount">
                    {amount === null ? '–' : formatMoney(convert(amount, from, currency, rates), currency)}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  )
}
