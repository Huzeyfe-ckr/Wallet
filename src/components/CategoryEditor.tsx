import { useId, useState, type KeyboardEvent } from 'react'
import { isTaken } from '../domain/categories'
import type { CustomCategory } from '../domain/types'
import { useApp } from '../state/AppState'
import { CategoryIcon, CUSTOM_ICONS } from './CategoryIcon'

const KINDS = [
  { value: 'besoin', label: 'Besoin' },
  { value: 'envie', label: 'Envie' },
] as const

interface Props {
  initial?: CustomCategory
  onSave: (category: CustomCategory) => void
  onCancel: () => void
  onDelete?: () => void
}

/**
 * Nom, type et icône d'une catégorie. Ce n'est pas un <form> : il s'ouvre aussi
 * à l'intérieur du formulaire d'une dépense ou du budget.
 */
export function CategoryEditor({ initial, onSave, onCancel, onDelete }: Props) {
  const id = useId()
  const { categories } = useApp()
  const [label, setLabel] = useState(initial?.label ?? '')
  const [kind, setKind] = useState(initial?.kind ?? 'envie')
  const [icon, setIcon] = useState(initial?.icon ?? 'etiquette')
  const [error, setError] = useState('')

  function submit() {
    const name = label.trim()
    if (!name) setError('Donne un nom à la catégorie.')
    else if (isTaken(name, categories, initial?.id)) setError(`« ${name} » existe déjà.`)
    else onSave({ id: initial?.id ?? `perso-${crypto.randomUUID()}`, label: name, kind, icon })
  }

  function onKeyDown(event: KeyboardEvent) {
    if (event.key !== 'Enter') return
    // Entrée crée la catégorie, sans envoyer le formulaire autour.
    event.preventDefault()
    submit()
  }

  return (
    <div className="category-editor" role="group" aria-label={initial ? 'Modifier la catégorie' : 'Nouvelle catégorie'}>
      <div className="field">
        <label htmlFor={`${id}-label`}>Nom de la catégorie</label>
        <input
          id={`${id}-label`}
          autoFocus
          autoComplete="off"
          maxLength={24}
          placeholder="Voyages, sport…"
          value={label}
          onChange={(event) => setLabel(event.target.value)}
          onKeyDown={onKeyDown}
          aria-invalid={error !== ''}
        />
        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}
      </div>
      <fieldset className="field">
        <legend>Type, pour les graphiques</legend>
        <span className="switch">
          {KINDS.map((option) => (
            <label key={option.value}>
              <input
                type="radio"
                name={`${id}-kind`}
                checked={kind === option.value}
                onChange={() => setKind(option.value)}
              />
              <span>{option.label}</span>
            </label>
          ))}
        </span>
      </fieldset>
      <fieldset className="field">
        <legend>Icône</legend>
        <div className="icon-choices">
          {CUSTOM_ICONS.map((option) => (
            <label key={option.id} className="category-choice" title={option.label}>
              <input
                type="radio"
                name={`${id}-icon`}
                aria-label={option.label}
                checked={icon === option.id}
                onChange={() => setIcon(option.id)}
              />
              <CategoryIcon category={option} />
            </label>
          ))}
        </div>
      </fieldset>
      <div className="form-actions">
        {onDelete && (
          <button type="button" className="button danger" onClick={onDelete}>
            Supprimer
          </button>
        )}
        <button type="button" className="button" onClick={onCancel}>
          Annuler
        </button>
        <button type="button" className="button primary" onClick={submit}>
          {initial ? 'Enregistrer' : 'Créer la catégorie'}
        </button>
      </div>
    </div>
  )
}
