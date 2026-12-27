import { describe, expect, it } from 'vitest'
import { monthOutlook } from './outlook'
import type { Expense } from './types'

const make = (date: string, amount: number, category: Expense['category'] = 'courses'): Expense => ({
  id: `${date}-${amount}`,
  date,
  amount,
  currency: 'EUR',
  rate: 55,
  category,
  note: '',
})

describe('monthOutlook', () => {
  it('partage le reste entre les jours qui restent', () => {
    // Le 22 janvier, il reste 10 jours. 800 € - 500 € = 300 €, soit 30 € par jour.
    const outlook = monthOutlook([make('2027-01-03', 50000)], 80000, '2027-01-22', 'EUR')
    expect(outlook).toMatchObject({ spent: 50000, left: 30000, daysLeft: 10, leftToday: 3000 })
  })

  it('déduit ce qui est déjà dépensé aujourd’hui, sans baisser la part du jour', () => {
    const expenses = [make('2027-01-03', 50000), make('2027-01-22', 1000)]
    expect(monthOutlook(expenses, 80000, '2027-01-22', 'EUR').leftToday).toBe(2000)
  })

  it('devient négatif quand le budget est dépassé', () => {
    const outlook = monthOutlook([make('2027-01-03', 90000)], 80000, '2027-01-31', 'EUR')
    expect(outlook.left).toBe(-10000)
    expect(outlook.leftToday).toBe(-10000)
  })

  it('projette les dépenses courantes mais pas le loyer', () => {
    // 100 € de courses en 10 jours : 310 € sur 31 jours, plus 400 € de loyer.
    const expenses = [make('2027-01-02', 40000, 'logement'), make('2027-01-05', 10000)]
    expect(monthOutlook(expenses, 80000, '2027-01-10', 'EUR').projection).toBe(71000)
  })

  it('ne prévoit rien les premiers jours', () => {
    expect(monthOutlook([make('2027-01-02', 5000)], 80000, '2027-01-04', 'EUR').projection).toBeNull()
  })

  it('raccourcit le mois d’arrivée et celui du retour', () => {
    const stay = { start: '2027-01-11', end: '2027-01-25' }
    const outlook = monthOutlook([make('2027-01-12', 10000)], 80000, '2027-01-20', 'EUR', stay)
    expect(outlook.daysLeft).toBe(6)
    // 100 € en 10 jours de présence, sur 15 jours de séjour ce mois-ci.
    expect(outlook.projection).toBe(15000)
  })

  it('ignore les autres mois', () => {
    expect(monthOutlook([make('2026-12-31', 5000)], 80000, '2027-01-04', 'EUR').spent).toBe(0)
  })
})
