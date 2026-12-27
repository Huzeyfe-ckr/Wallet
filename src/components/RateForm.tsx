import { useId, useState, type FormEvent } from 'react'
import { formatShortDate, todayISO } from '../domain/dates'
import { formatRate } from '../domain/money'
import { useApp } from '../state/AppState'

/** Lit un taux tapé à la main, avec une virgule ou un point. */
function parseRate(input: string): number | null {
  const value = Number(input.trim().replace(',', '.'))
  return Number.isFinite(value) && value > 0 ? value : null
}

export function RateForm() {
  const id = useId()
  const { data, dispatch } = useApp()
  const { rate, rateDate } = data.settings
  const [input, setInput] = useState('')
  const [error, setError] = useState(false)

  function submit(event: FormEvent) {
    event.preventDefault()
    const parsed = parseRate(input)
    setError(parsed === null)
    if (parsed === null) return
    dispatch({ type: 'settings/update', settings: { rate: parsed, rateDate: todayISO() } })
    setInput('')
  }

  return (
    <section className="card stack">
      <h2>Taux de change</h2>
      <p>
        <strong>{formatRate(rate)}</strong> <span className="muted">au {formatShortDate(rateDate)}</span>
      </p>
      <form className="inline-form" onSubmit={submit} noValidate>
        <div className="field">
          <label htmlFor={id}>Livres turques pour 1 €</label>
          <input
            id={id}
            inputMode="decimal"
            autoComplete="off"
            placeholder={String(rate).replace('.', ',')}
            value={input}
            onChange={(event) => setInput(event.target.value)}
            aria-invalid={error}
          />
        </div>
        <button type="submit" className="button">
          Changer le taux
        </button>
      </form>
      {error && (
        <p className="error" role="alert">
          Entre un nombre supérieur à zéro, par exemple 55,20.
        </p>
      )}
      <p className="muted">Le nouveau taux sert aux prochaines saisies. Les dépenses déjà notées gardent le leur.</p>
    </section>
  )
}
