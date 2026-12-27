import { beforeEach, describe, expect, it, vi } from 'vitest'
import { serialize } from '../domain/schema'
import type { Expense } from '../domain/types'
import { emptyData } from '../state/reducer'
import { load, RESCUE_KEY, save, STORAGE_KEY } from './local'

const expense: Expense = {
  id: 'a',
  date: '2027-01-04',
  amount: 8550,
  currency: 'TRY',
  rates: { TRY: 55 },
  category: 'courses',
  note: 'Migros',
}

beforeEach(() => localStorage.clear())

describe('stockage local', () => {
  it('part de zéro sans données', () => {
    expect(load()).toEqual({ data: emptyData, unreadable: false })
  })

  it('retrouve ce qui a été enregistré', () => {
    const data = {
      ...emptyData,
      categories: [{ id: 'perso-1', label: 'Voyages', kind: 'envie' as const, icon: 'avion' }],
      expenses: [expense, { ...expense, id: 'v', category: 'perso-1' }],
      budget: { currency: 'EUR' as const, amounts: { courses: 15000 } },
      incomes: [{ id: 'b', date: '2027-01-02', amount: 60000, currency: 'EUR' as const, rates: { TRY: 55 }, label: 'Bourse' }],
      recurring: [
        {
          id: 'c',
          note: 'Loyer',
          amount: 1950000,
          currency: 'TRY' as const,
          category: 'logement' as const,
          start: '2027-01-01',
          lastMonth: '2027-01',
        },
      ],
      stay: { start: '2027-01-01', end: '2027-06-30' },
    }
    expect(save(data)).toBe(true)
    expect(load()).toEqual({ data, unreadable: false })
  })

  it('convertit les données de la version 1.0', () => {
    const raw = {
      version: 1,
      expenses: [{ ...expense, rates: undefined, rate: 48.5 }],
      incomes: [{ id: 'b', date: '2027-01-02', amount: 60000, currency: 'EUR', rate: 48.5, label: 'Bourse' }],
      settings: { display: 'TRY', rate: 49, rateDate: '2027-01-04' },
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(raw))
    const { data, unreadable } = load()
    expect(unreadable).toBe(false)
    expect(data.expenses).toEqual([{ ...expense, rates: { TRY: 48.5 } }])
    expect(data.incomes[0]!.rates).toEqual({ TRY: 48.5 })
    expect(data.settings).toMatchObject({ display: 'TRY', ratesDate: '2027-01-04', bankRates: {} })
    expect(data.settings.rates.TRY).toBe(49)
    expect(data.settings.rates.USD).toBeGreaterThan(0)
  })

  it('reprend les données enregistrées sous l’ancien nom de l’app', () => {
    const data = { ...emptyData, expenses: [expense] }
    localStorage.setItem('cuzdan', serialize(data))
    expect(load()).toEqual({ data, unreadable: false })
    expect(localStorage.getItem('cuzdan')).toBeNull()
    expect(load()).toEqual({ data, unreadable: false })
  })

  it('garde l’ancienne copie si la nouvelle ne peut pas être écrite', () => {
    const data = { ...emptyData, expenses: [expense] }
    localStorage.setItem('cuzdan', serialize(data))
    const full = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('QuotaExceededError')
    })
    expect(load().data).toEqual(data)
    full.mockRestore()
    expect(localStorage.getItem('cuzdan')).not.toBeNull()
  })

  it.each([
    ['du texte cassé', '{oups'],
    ['une version inconnue', JSON.stringify({ version: 99, expenses: [] })],
    ['une date impossible', JSON.stringify({ version: 2, expenses: [{ ...expense, date: '2027-02-31' }] })],
    ['une catégorie inconnue', JSON.stringify({ version: 2, expenses: [{ ...expense, category: 'rien' }] })],
    ['un montant négatif', JSON.stringify({ version: 2, expenses: [{ ...expense, amount: -5 }] })],
  ])('garde une copie de secours face à %s', (_, raw) => {
    localStorage.setItem(STORAGE_KEY, raw)
    expect(load().unreadable).toBe(true)
    expect(localStorage.getItem(RESCUE_KEY)).toBe(raw)
  })
})
