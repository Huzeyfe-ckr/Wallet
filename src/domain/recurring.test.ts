import { describe, expect, it } from 'vitest'
import { applyRecurring, nextOccurrence, occurrence, reservedThisMonth } from './recurring'
import type { Recurring } from './types'

const rent: Recurring = {
  id: 'rent',
  note: 'Loyer',
  amount: 1950000,
  currency: 'TRY',
  category: 'logement',
  start: '2027-01-31',
  lastMonth: null,
}

const ratesFor = () => ({ TRY: 50 })

describe('occurrence', () => {
  it('ramène le 31 au dernier jour des mois courts', () => {
    expect(occurrence('2027-01-31', '2027-02')).toBe('2027-02-28')
    expect(occurrence('2027-01-31', '2027-03')).toBe('2027-03-31')
  })
})

describe('applyRecurring', () => {
  it('rattrape toutes les échéances passées', () => {
    const { expenses, recurring } = applyRecurring([rent], '2027-03-30', ratesFor, null)
    expect(expenses.map(({ id, date }) => [id, date])).toEqual([
      ['rent:2027-01', '2027-01-31'],
      ['rent:2027-02', '2027-02-28'],
    ])
    expect(recurring[0]!.lastMonth).toBe('2027-02')
  })

  it('n’ajoute rien la deuxième fois', () => {
    const { recurring } = applyRecurring([rent], '2027-03-30', ratesFor, null)
    const again = applyRecurring(recurring, '2027-03-30', ratesFor, null)
    expect(again.expenses).toEqual([])
    expect(again.recurring[0]).toBe(recurring[0])
  })

  it('s’arrête au retour', () => {
    const stay = { start: '2027-01-01', end: '2027-02-15' }
    const { expenses, recurring } = applyRecurring([rent], '2027-06-01', ratesFor, stay)
    expect(expenses).toHaveLength(1)
    expect(nextOccurrence(recurring[0]!, stay)).toBeNull()
  })
})

describe('reservedThisMonth', () => {
  it('réserve ce qui reste à payer, puis plus rien une fois payé', () => {
    expect(reservedThisMonth([rent], '2027-01-10', null, 'EUR', { TRY: 50 })).toBe(39000)
    const { recurring } = applyRecurring([rent], '2027-01-31', ratesFor, null)
    expect(reservedThisMonth(recurring, '2027-01-31', null, 'EUR', { TRY: 50 })).toBe(0)
  })
})
