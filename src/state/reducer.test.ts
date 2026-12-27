import { describe, expect, it } from 'vitest'
import type { Expense, Recurring } from '../domain/types'
import { emptyData, reducer } from './reducer'

const expense: Expense = {
  id: 'a',
  date: '2027-01-04',
  amount: 100,
  currency: 'TRY',
  rates: { TRY: 55 },
  category: 'courses',
  note: '',
}
const internet: Recurring = {
  id: 'net',
  note: 'Internet',
  amount: 95000,
  currency: 'TRY',
  category: 'factures',
  start: '2027-01-05',
  lastMonth: null,
}

describe('reducer', () => {
  it('modifie une dépense sans toucher aux autres', () => {
    const data = { ...emptyData, expenses: [expense, { ...expense, id: 'b' }] }
    const next = reducer(data, { type: 'expense/update', expense: { ...expense, amount: 200 } })
    expect(next.expenses.map(({ amount }) => amount)).toEqual([200, 100])
  })

  it('ne recrée pas une échéance supprimée', () => {
    let data = reducer(emptyData, { type: 'recurring/save', recurring: internet })
    data = reducer(data, { type: 'recurring/apply', today: '2027-01-10' })
    expect(data.expenses).toHaveLength(1)
    data = reducer(data, { type: 'expense/remove', id: 'net:2027-01' })
    expect(reducer(data, { type: 'recurring/apply', today: '2027-01-11' })).toBe(data)
  })

  it('déplace dans Divers ce que contenait une catégorie supprimée', () => {
    const category = { id: 'perso-1', label: 'Voyages', kind: 'envie' as const, icon: 'avion' }
    let data = reducer(emptyData, { type: 'category/save', category })
    data = {
      ...data,
      expenses: [{ ...expense, category: 'perso-1' }, { ...expense, id: 'b' }],
      recurring: [{ ...internet, category: 'perso-1' }],
      budget: { currency: 'EUR', amounts: { 'perso-1': 5000, divers: 1000, courses: 2000 } },
    }
    data = reducer(data, { type: 'category/remove', id: 'perso-1' })
    expect(data.categories).toEqual([])
    expect(data.expenses.map(({ category }) => category)).toEqual(['divers', 'courses'])
    expect(data.recurring[0]!.category).toBe('divers')
    expect(data.budget.amounts).toEqual({ divers: 6000, courses: 2000 })
  })
})
