import type { ISODate, MonthKey } from './types'

const pad = (value: number) => String(value).padStart(2, '0')

/** Date du jour dans le fuseau de l'appareil. */
export function todayISO(now = new Date()): ISODate {
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`
}

// Les calculs passent par UTC : pas de décalage au changement d'heure.
const toUTC = (date: ISODate) => new Date(`${date}T00:00:00Z`)

const dayFormat = new Intl.DateTimeFormat('fr-FR', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  timeZone: 'UTC',
})

/** « lundi 4 janvier » */
export function formatDay(date: ISODate): string {
  return dayFormat.format(toUTC(date))
}

const shortFormat = new Intl.DateTimeFormat('fr-FR', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
})

/** « 4 janv. 2027 » */
export function formatShortDate(date: ISODate): string {
  return shortFormat.format(toUTC(date))
}

const monthFormat = new Intl.DateTimeFormat('fr-FR', { month: 'long', year: 'numeric', timeZone: 'UTC' })

export function monthOf(date: ISODate): MonthKey {
  return date.slice(0, 7)
}

/** « janvier 2027 » */
export function formatMonth(month: MonthKey): string {
  return monthFormat.format(toUTC(`${month}-01`))
}

export function addMonths(month: MonthKey, count: number): MonthKey {
  const [year, index] = month.split('-').map(Number) as [number, number]
  return new Date(Date.UTC(year, index - 1 + count, 1)).toISOString().slice(0, 7)
}
