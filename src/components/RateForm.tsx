import { useId, useState, type FormEvent } from 'react'
import { formatShortDate, todayISO } from '../domain/dates'
import { formatRate } from '../domain/money'
import { useApp } from '../state/AppState'
import { useUI } from '../state/UIState'
import { fetchRate } from '../storage/rate'

/** Lit un taux tapé à la main, avec une virgule ou un point. */
function parseRate(input: string): number | null {
  const value = Number(input.trim().replace(',', '.'))
  return Number.isFinite(value) && value > 0 ? value : null
}

export function RateForm() {
  const id = useId()
  const { data, dispatch } = useApp()
  const { notify } = useUI()
  const { rate, rateDate } = data.settings
  const [input, setInput] = useState('')
  const [error, setError] = useState(false)
  const [status, setStatus] = useState<'prêt' | 'chargement' | 'échec'>('prêt')

  async function update() {
    setStatus('chargement')
    try {
      const latest = await fetchRate()
      dispatch({ type: 'settings/update', settings: { rate: latest.rate, rateDate: latest.date } })
      notify({ message: `Taux à jour : ${formatRate(latest.rate)}` })
      setStatus('prêt')
    } catch {
      setStatus('échec')
    }
  }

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
      <div className="section-header">
        <p>
          <strong>{formatRate(rate)}</strong> <span className="muted">au {formatShortDate(rateDate)}</span>
        </p>
        <button type="button" className="button" onClick={update} disabled={status === 'chargement'}>
          {status === 'chargement' ? 'Mise à jour…' : 'Mettre à jour'}
        </button>
      </div>
      {status === 'échec' && (
        <p className="error" role="alert">
          Le taux n’a pas pu être récupéré. Vérifie ta connexion ou saisis-le ci-dessous ; {formatRate(rate)} reste
          utilisé.
        </p>
      )}
      <form className="inline-form" onSubmit={submit} noValidate>
        <div className="field">
          <label htmlFor={id}>Ou saisis le taux de ta banque, en livres pour 1 €</label>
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
