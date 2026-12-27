import { expect, it } from 'vitest'
import { CATEGORIES } from './categories'
import { toCSV } from './csv'
import type { Expense } from './types'

const make = (date: string, note: string): Expense => ({
  id: date,
  date,
  amount: 125050,
  currency: 'TRY',
  rates: { TRY: 50 },
  category: 'restaurants',
  note,
})

it('écrit un CSV lisible par un tableur français', () => {
  const lines = toCSV([make('2027-01-05', 'Çay ; "simit"'), make('2027-01-04', '')], {}, CATEGORIES).split('\r\n')
  expect(lines[0]).toBe('\ufeffDate;Catégorie;Note;Montant;Devise;Taux pour 1 €;Montant EUR;Montant TRY')
  expect(lines[1]).toBe('2027-01-04;Restos et cafés;;1250,50;TRY;50,0000;25,01;1250,50')
  expect(lines[2]).toContain('"Çay ; ""simit"""')
})

it('neutralise une note qui serait lue comme une formule', () => {
  expect(toCSV([make('2027-01-05', '=1+1')], {}, CATEGORIES)).toContain(";'=1+1;")
})
