import { useId, useState, type FormEvent } from 'react'
import { currencyName } from '../domain/currencies'
import { formatShortDate, todayISO } from '../domain/dates'
import { formatRate } from '../domain/money'
import type { Currency } from '../domain/types'
import { useApp } from '../state/AppState'
import { useUI } from '../state/UIState'
import { fetchRates } from '../storage/rates'
import { CurrencyOptions } from './CurrencyOptions'

/** Lit un taux tapé à la main, avec une virgule ou un point. */
function parseRate(input: string): number | null {
  const value = Number(input.trim().replace(',', '.'))
  return Number.isFinite(value) && value > 0 ? value : null
}

/** Taux lus en ligne chaque jour, et taux de la banque pour qui veut être exact. */
export function RatesSection() {
  const id = useId()
  const { data, dispatch, rates } = useApp()
  const { notify } = useUI()
  const { bankRates, ratesDate } = data.settings
  const [currency, setCurrency] = useState<Currency>('TRY')
  const [input, setInput] = useState('')
  const [error, setError] = useState(false)
  const [status, setStatus] = useState<'prêt' | 'chargement' | 'échec'>('prêt')

  async function update() {
    setStatus('chargement')
    try {
      dispatch({ type: 'rates/read', rates: await fetchRates(), today: todayISO() })
      notify({ message: 'Taux de change à jour' })
      setStatus('prêt')
    } catch {
      setStatus('échec')
    }
  }

  function submit(event: FormEvent) {
    event.preventDefault()
    const rate = parseRate(input)
    setError(rate === null)
    if (rate === null) return
    dispatch({ type: 'settings/update', settings: { bankRates: { ...bankRates, [currency]: rate } } })
    setInput('')
  }

  function forget(target: Currency) {
    const kept = Object.entries(bankRates).filter(([key]) => key !== target)
    dispatch({ type: 'settings/update', settings: { bankRates: Object.fromEntries(kept) } })
  }

  return (
    <section className="card stack">
      <h2>Taux de change</h2>
      <div className="section-header">
        <p>
          <strong>{formatRate('EUR', 'TRY', rates)}</strong>{' '}
          <span className="muted">
            {bankRates.TRY ? 'taux de ta banque' : `lu en ligne le ${formatShortDate(ratesDate)}`}
          </span>
        </p>
        <button type="button" className="button" onClick={update} disabled={status === 'chargement'}>
          {status === 'chargement' ? 'Mise à jour…' : 'Mettre à jour'}
        </button>
      </div>
      {status === 'échec' && (
        <p className="error" role="alert">
          Les taux n’ont pas pu être récupérés. Vérifie ta connexion ; ceux du {formatShortDate(ratesDate)} restent
          utilisés.
        </p>
      )}
      <p className="muted">
        L’app relit les taux de toutes les devises une fois par jour. Les dépenses déjà notées gardent leur taux d’origine.
      </p>
      <form className="stack" onSubmit={submit} noValidate>
        <h3>Taux de ta banque</h3>
        <p className="muted">S’il est différent, saisis-le : il remplace celui lu en ligne.</p>
        <div className="inline-form">
          <div className="field">
            <label htmlFor={`${id}-currency`}>Devise</label>
            <select
              id={`${id}-currency`}
              value={currency}
              onChange={(event) => setCurrency(event.target.value)}
            >
              <CurrencyOptions without="EUR" />
            </select>
          </div>
          <div className="field">
            <label htmlFor={`${id}-rate`}>Montant pour 1 €</label>
            <input
              id={`${id}-rate`}
              inputMode="decimal"
              autoComplete="off"
              placeholder="55,20"
              value={input}
              onChange={(event) => setInput(event.target.value)}
              aria-invalid={error}
            />
          </div>
          <button type="submit" className="button">
            Utiliser ce taux
          </button>
        </div>
        {error && (
          <p className="error" role="alert">
            Entre un nombre supérieur à zéro, par exemple 55,20.
          </p>
        )}
      </form>
      {Object.keys(bankRates).length > 0 && (
        <ul className="list">
          {Object.keys(bankRates).map((key) => (
            <li key={key} className="list-row">
              <span className="list-main">
                <strong>{formatRate('EUR', key, bankRates)}</strong>
                <span className="muted">{currencyName(key)}</span>
              </span>
              <button type="button" className="button" onClick={() => forget(key)}>
                Retirer
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
