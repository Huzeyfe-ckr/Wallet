import { useId } from 'react'
import { CATEGORIES } from '../domain/categories'
import type { CategoryId } from '../domain/types'
import { CategoryIcon } from './CategoryIcon'

interface Props {
  value: CategoryId | null
  error: boolean
  onChange: (value: CategoryId) => void
}

export function CategoryPicker({ value, error, onChange }: Props) {
  const name = useId()
  return (
    <fieldset className="field">
      <legend>Catégorie</legend>
      <div className="category-grid">
        {CATEGORIES.map((item) => (
          <label key={item.id} className="category-choice" title={item.hint}>
            <input
              type="radio"
              name={name}
              value={item.id}
              checked={value === item.id}
              onChange={() => onChange(item.id)}
            />
            <CategoryIcon id={item.id} />
            <span>{item.label}</span>
          </label>
        ))}
      </div>
      {error && (
        <p className="error" role="alert">
          Choisis une catégorie.
        </p>
      )}
    </fieldset>
  )
}
