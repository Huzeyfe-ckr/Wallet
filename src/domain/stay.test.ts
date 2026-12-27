import { describe, expect, it } from 'vitest'
import { stayOutlook } from './stay'
import type { Expense, Income } from './types'

const stay = { start: '2027-02-01', end: '2027-02-28' }
const income = (date: string, amount: number): Income => ({
  id: date,
  date,
  amount,
  currency: 'EUR',
  rates: { TRY: 50 },
  label: 'Bourse',
})
const expense = (date: string, amount: number, rate = 50): Expense => ({
  id: date,
  date,
  amount,
  currency: 'TRY',
  rates: { TRY: rate },
  category: 'courses',
  note: '',
})
const base = { stay, currency: 'EUR' as const, rates: { TRY: 60 }, expenses: [], incomes: [] }

describe('stayOutlook', () => {
  it('étale le solde et les rentrées à venir jusqu’au retour', () => {
    const outlook = stayOutlook({
      ...base,
      today: '2027-02-19',
      incomes: [income('2027-01-15', 100000), income('2027-02-25', 20000), income('2027-03-10', 99999)],
      expenses: [expense('2027-02-03', 1000000)],
    })
    // 1 000 € - 200 € = 800 €, plus 200 € attendus, sur 10 jours.
    expect(outlook).toMatchObject({ phase: 'pendant', balance: 80000, upcoming: 20000, daysLeft: 10, perDay: 10000 })
  })

  it('compte tout le séjour avant le départ', () => {
    const outlook = stayOutlook({ ...base, today: '2027-01-10', incomes: [income('2027-01-05', 280000)] })
    expect(outlook).toMatchObject({ phase: 'avant', daysLeft: 28, perDay: 10000 })
  })

  it('ne divise pas par zéro une fois rentré', () => {
    expect(stayOutlook({ ...base, today: '2027-03-01' })).toMatchObject({ phase: 'fini', daysLeft: 0, perDay: null })
  })

  it('garde le taux d’époque des dépenses et affiche au taux du jour', () => {
    const outlook = stayOutlook({
      ...base,
      currency: 'TRY',
      today: '2027-02-28',
      incomes: [income('2027-02-01', 10000)],
      expenses: [expense('2027-02-02', 100000, 50)],
    })
    // 100 € - 20 € = 80 €, affichés à 60 ₺ pour 1 €.
    expect(outlook.balance).toBe(480000)
  })
})
