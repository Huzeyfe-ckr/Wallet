import { ChevronLeft, ChevronRight } from 'lucide-react'
import { addMonths, formatMonth } from '../domain/dates'
import type { MonthKey } from '../domain/types'

export function MonthPicker({ month, onChange }: { month: MonthKey; onChange: (month: MonthKey) => void }) {
  return (
    <div className="month-picker">
      <button type="button" className="icon-button" aria-label="Mois précédent" onClick={() => onChange(addMonths(month, -1))}>
        <ChevronLeft size={20} aria-hidden />
      </button>
      <strong aria-live="polite">{formatMonth(month)}</strong>
      <button type="button" className="icon-button" aria-label="Mois suivant" onClick={() => onChange(addMonths(month, 1))}>
        <ChevronRight size={20} aria-hidden />
      </button>
    </div>
  )
}
