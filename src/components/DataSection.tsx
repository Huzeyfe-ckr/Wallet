import { Download, Upload } from 'lucide-react'
import { useRef, useState, type ChangeEvent } from 'react'
import { toCSV } from '../domain/csv'
import { todayISO } from '../domain/dates'
import { serialize } from '../domain/schema'
import { useApp } from '../state/AppState'
import { emptyData, type AppData } from '../state/reducer'
import { useUI } from '../state/UIState'
import { download } from '../storage/file'
import { decode } from '../storage/local'
import { Dialog } from './Dialog'

type Pending = { kind: 'restaurer'; data: AppData } | { kind: 'effacer' }

const count = (total: number, word: string) => `${total} ${word}${total > 1 ? 's' : ''}`

/** Export, sauvegarde, restauration et remise à zéro. */
export function DataSection() {
  const { data, dispatch, categories, rates } = useApp()
  const { notify } = useUI()
  const input = useRef<HTMLInputElement>(null)
  const [error, setError] = useState(false)
  const [pending, setPending] = useState<Pending | null>(null)

  async function read(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    // Vide le champ pour pouvoir choisir deux fois le même fichier.
    event.target.value = ''
    if (!file) return
    const restored = decode(await file.text())
    setError(restored === null)
    if (restored) setPending({ kind: 'restaurer', data: restored })
  }

  function confirm() {
    if (!pending) return
    const next = pending.kind === 'restaurer' ? pending.data : { ...emptyData, settings: data.settings }
    dispatch({ type: 'data/replace', data: next })
    notify({
      message: pending.kind === 'restaurer' ? 'Données restaurées' : 'Données effacées',
      undo: () => dispatch({ type: 'data/replace', data }),
    })
    setPending(null)
  }

  return (
    <section className="card stack">
      <h2>Tes données</h2>
      <p className="muted">
        Tout est enregistré dans ce navigateur, rien n’est envoyé en ligne. Vider les données du navigateur efface
        aussi ton budget : fais une sauvegarde de temps en temps.
      </p>
      <div className="button-row">
        <button
          type="button"
          className="button primary"
          onClick={() => download(`wallet-sauvegarde-${todayISO()}.json`, serialize(data), 'application/json')}
        >
          <Download size={18} aria-hidden /> Sauvegarder
        </button>
        <button type="button" className="button" onClick={() => input.current?.click()}>
          <Upload size={18} aria-hidden /> Restaurer
        </button>
        <button
          type="button"
          className="button"
          disabled={data.expenses.length === 0}
          onClick={() => download(`wallet-depenses-${todayISO()}.csv`, toCSV(data.expenses, rates, categories), 'text/csv')}
        >
          Exporter en CSV
        </button>
      </div>
      <input ref={input} type="file" accept="application/json,.json" hidden onChange={read} aria-label="Sauvegarde" />
      {error && (
        <p className="error" role="alert">
          Ce fichier n’est pas une sauvegarde Wallet valide. Tes données n’ont pas changé.
        </p>
      )}
      <button type="button" className="button danger" onClick={() => setPending({ kind: 'effacer' })}>
        Tout effacer
      </button>

      {pending && (
        <Dialog
          title={pending.kind === 'restaurer' ? 'Restaurer cette sauvegarde ?' : 'Tout effacer ?'}
          onClose={() => setPending(null)}
        >
          <div className="form">
            <p>
              {pending.kind === 'restaurer'
                ? `Elle contient ${count(pending.data.expenses.length, 'dépense')}. Elle remplacera ${count(data.expenses.length, 'dépense')} enregistrée${data.expenses.length > 1 ? 's' : ''} ici.`
                : `${count(data.expenses.length, 'dépense')}, ton budget, tes rentrées, tes catégories et tes dépenses fixes seront effacés.`}
            </p>
            <div className="form-actions">
              <button type="button" className="button" onClick={() => setPending(null)}>
                Annuler
              </button>
              <button type="button" className="button primary" onClick={confirm}>
                {pending.kind === 'restaurer' ? 'Restaurer' : 'Tout effacer'}
              </button>
            </div>
          </div>
        </Dialog>
      )}
    </section>
  )
}
