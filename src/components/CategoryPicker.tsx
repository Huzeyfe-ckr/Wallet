import { Plus } from 'lucide-react'
import { useId, useState } from 'react'
import type { CategoryId } from '../domain/types'
import { useApp } from '../state/AppState'
import { CategoryEditor } from './CategoryEditor'
import { CategoryIcon } from './CategoryIcon'

interface Props {
  value: CategoryId | null
  error: boolean
  onChange: (value: CategoryId) => void
}

export function CategoryPicker({ value, error, onChange }: Props) {
  const name = useId()
  const { categories, dispatch } = useApp()
  const [creating, setCreating] = useState(false)

  return (
    <fieldset className="field">
      <legend>Catégorie</legend>
      <div className="category-grid">
        {categories.map((item) => (
          <label key={item.id} className="category-choice" title={item.hint}>
            <input
              type="radio"
              name={name}
              value={item.id}
              checked={value === item.id}
              onChange={() => onChange(item.id)}
            />
            <CategoryIcon category={item} />
            <span>{item.label}</span>
          </label>
        ))}
        {!creating && (
          <button type="button" className="category-choice new" onClick={() => setCreating(true)}>
            <Plus size={20} strokeWidth={1.75} aria-hidden />
            <span>Nouvelle</span>
          </button>
        )}
      </div>
      {creating && (
        <CategoryEditor
          onCancel={() => setCreating(false)}
          onSave={(category) => {
            dispatch({ type: 'category/save', category })
            onChange(category.id)
            setCreating(false)
          }}
        />
      )}
      {error && (
        <p className="error" role="alert">
          Choisis une catégorie.
        </p>
      )}
    </fieldset>
  )
}
