import { expect, it } from 'vitest'
import { addDays, addMonths, countDays, formatMonth, lastDay, monthOf, todayISO, weekdayOf } from './dates'

it('donne la date locale du jour', () => {
  expect(todayISO(new Date(2027, 0, 5, 23, 59))).toBe('2027-01-05')
})

it('passe d’un mois à l’autre, même au changement d’année', () => {
  expect(addMonths('2026-12', 1)).toBe('2027-01')
  expect(addMonths('2027-01', -1)).toBe('2026-12')
  expect(monthOf('2027-01-31')).toBe('2027-01')
  expect(formatMonth('2027-01')).toBe('janvier 2027')
})

it('compte les jours sans se tromper au changement d’heure', () => {
  expect(countDays('2027-03-01', '2027-03-31')).toBe(31)
  expect(countDays('2027-01-05', '2027-01-05')).toBe(1)
  expect(addDays('2027-02-28', 1)).toBe('2027-03-01')
  expect(lastDay('2028-02')).toBe('2028-02-29')
})

it('commence la semaine le lundi', () => {
  expect(weekdayOf('2027-01-04')).toBe(0)
  expect(weekdayOf('2027-01-03')).toBe(6)
})
