import { expect, it } from 'vitest'
import { addMonths, formatMonth, monthOf, todayISO } from './dates'

it('donne la date locale du jour', () => {
  expect(todayISO(new Date(2027, 0, 5, 23, 59))).toBe('2027-01-05')
})

it('passe d’un mois à l’autre, même au changement d’année', () => {
  expect(addMonths('2026-12', 1)).toBe('2027-01')
  expect(addMonths('2027-01', -1)).toBe('2026-12')
  expect(monthOf('2027-01-31')).toBe('2027-01')
  expect(formatMonth('2027-01')).toBe('janvier 2027')
})
