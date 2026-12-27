import { useId, useState, type FormEvent } from 'react'
import type { Stay } from '../domain/types'

export function StayForm({ stay, onSubmit }: { stay: Stay | null; onSubmit: (stay: Stay) => void }) {
  const id = useId()
  const [start, setStart] = useState(stay?.start ?? '')
  const [end, setEnd] = useState(stay?.end ?? '')
  const [error, setError] = useState('')

  function submit(event: FormEvent) {
    event.preventDefault()
    if (!start || !end) return setError('Indique la date de départ et la date de retour.')
    if (end < start) return setError('Le retour doit être après le départ.')
    setError('')
    onSubmit({ start, end })
  }

  return (
    <form className="stack" onSubmit={submit} noValidate>
      <div className="field-row">
        <div className="field">
          <label htmlFor={`${id}-start`}>Départ</label>
          <input id={`${id}-start`} type="date" value={start} onChange={(event) => setStart(event.target.value)} />
        </div>
        <div className="field">
          <label htmlFor={`${id}-end`}>Retour</label>
          <input id={`${id}-end`} type="date" value={end} onChange={(event) => setEnd(event.target.value)} />
        </div>
      </div>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      <button type="submit" className="button">
        Enregistrer les dates
      </button>
    </form>
  )
}
