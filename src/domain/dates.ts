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

const DAY = 86_400_000

export function addDays(date: ISODate, count: number): ISODate {
  return new Date(toUTC(date).getTime() + count * DAY).toISOString().slice(0, 10)
}

/** Nombre de jours de `from` à `to`, les deux compris. */
export function countDays(from: ISODate, to: ISODate): number {
  return Math.round((toUTC(to).getTime() - toUTC(from).getTime()) / DAY) + 1
}

export function firstDay(month: MonthKey): ISODate {
  return `${month}-01`
}

export function lastDay(month: MonthKey): ISODate {
  return addDays(firstDay(addMonths(month, 1)), -1)
}

const shortMonthFormat = new Intl.DateTimeFormat('fr-FR', { month: 'short', timeZone: 'UTC' })

/** « janv. » */
export function formatShortMonth(month: MonthKey): string {
  return shortMonthFormat.format(toUTC(firstDay(month)))
}

/** Jour de la semaine, de 0 (lundi) à 6 (dimanche). */
export function weekdayOf(date: ISODate): number {
  return (toUTC(date).getUTCDay() + 6) % 7
}
