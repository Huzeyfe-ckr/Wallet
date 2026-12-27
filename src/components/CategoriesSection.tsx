import { useState } from 'react'
import type { CustomCategory } from '../domain/types'
import { useApp } from '../state/AppState'
import { useUI } from '../state/UIState'
import { CategoryEditor } from './CategoryEditor'
import { CategoryIcon } from './CategoryIcon'
import { Dialog } from './Dialog'

/** Catégories créées par l'utilisateur, à renommer ou à supprimer. */
export function CategoriesSection() {
  const { data, dispatch } = useApp()
  const { notify } = useUI()
  const [form, setForm] = useState<{ item?: CustomCategory } | null>(null)
  const edited = form?.item

  function remove(category: CustomCategory) {
    dispatch({ type: 'category/remove', id: category.id })
    notify({
      message: `${category.label} : passé dans Divers`,
      undo: () => dispatch({ type: 'data/replace', data }),
    })
    setForm(null)
  }

  return (
    <section className="card stack">
      <div className="section-header">
        <h2>Mes catégories</h2>
        <button type="button" className="button" onClick={() => setForm({})}>
          Ajouter
        </button>
      </div>
      {data.categories.length === 0 ? (
        <p className="muted">Voyages, sport, études : crée ce qui manque aux catégories de l’app.</p>
      ) : (
        <ul className="list">
          {data.categories.map((item) => (
            <li key={item.id}>
              <button type="button" className="list-row" onClick={() => setForm({ item })}>
                <span className="list-icon">
                  <CategoryIcon category={item} />
                </span>
                <span className="list-main">
                  <strong>{item.label}</strong>
                  <span className="muted">{item.kind === 'besoin' ? 'Besoin' : 'Envie'}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}

      {form && (
        <Dialog title={edited ? 'Modifier la catégorie' : 'Nouvelle catégorie'} onClose={() => setForm(null)}>
          <CategoryEditor
            initial={edited}
            onCancel={() => setForm(null)}
            onDelete={edited && (() => remove(edited))}
            onSave={(category) => {
              dispatch({ type: 'category/save', category })
              notify({ message: 'Catégorie enregistrée' })
              setForm(null)
            }}
          />
          {edited && <p className="muted">Si tu la supprimes, ses dépenses et son budget passent dans Divers.</p>}
        </Dialog>
      )}
    </section>
  )
}
