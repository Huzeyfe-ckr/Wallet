import { useMemo } from 'react'
import { reservedThisMonth } from '../domain/recurring'
import { useApp } from './AppState'

/** Dépenses fixes encore à payer ce mois-ci, dans la devise affichée. */
export function useReserved(): number {
  const { data, today } = useApp()
  const { recurring, stay, settings } = data
  return useMemo(
    () => reservedThisMonth(recurring, today, stay, settings.display, settings.rate),
    [recurring, today, stay, settings.display, settings.rate],
  )
}
