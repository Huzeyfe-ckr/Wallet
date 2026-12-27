import { describe, expect, it } from 'vitest'
import { toReference } from './expenses'
import { convert } from './money'
import { monthOutlook } from './outlook'
import type { Expense } from './types'

const make = (date: string, amount: number, category: Expense['category'] = 'courses'): Expense => ({
  id: `${date}-${amount}`,
  date,
  amount,
  currency: 'EUR',
  rates: { TRY: 55 },
  category,
  note: '',
})

describe('monthOutlook', () => {
  it('partage le reste entre les jours qui restent', () => {
    // Le 22 janvier, il reste 10 jours. 800 € - 500 € = 300 €, soit 30 € par jour.
    const outlook = monthOutlook({ expenses: [make('2027-01-03', 50000)], budget: 80000, today: '2027-01-22', currency: 'EUR' })
    expect(outlook).toMatchObject({ spent: 50000, left: 30000, daysLeft: 10, leftToday: 3000 })
  })

  it('déduit ce qui est déjà dépensé aujourd’hui, sans baisser la part du jour', () => {
    const expenses = [make('2027-01-03', 50000), make('2027-01-22', 1000)]
    expect(monthOutlook({ expenses, budget: 80000, today: '2027-01-22', currency: 'EUR' }).leftToday).toBe(2000)
  })

  it('devient négatif quand le budget est dépassé', () => {
    const outlook = monthOutlook({ expenses: [make('2027-01-03', 90000)], budget: 80000, today: '2027-01-31', currency: 'EUR' })
    expect(outlook.left).toBe(-10000)
    expect(outlook.leftToday).toBe(-10000)
  })

  it('projette les dépenses courantes mais pas le loyer', () => {
    // 100 € de courses en 10 jours : 310 € sur 31 jours, plus 400 € de loyer.
    const expenses = [make('2027-01-02', 40000, 'logement'), make('2027-01-05', 10000)]
    expect(monthOutlook({ expenses, budget: 80000, today: '2027-01-10', currency: 'EUR' }).projection).toBe(71000)
  })

  it('ne prévoit rien les premiers jours', () => {
    expect(monthOutlook({ expenses: [make('2027-01-02', 5000)], budget: 80000, today: '2027-01-04', currency: 'EUR' }).projection).toBeNull()
  })

  it('raccourcit le mois d’arrivée et celui du retour', () => {
    const stay = { start: '2027-01-11', end: '2027-01-25' }
    const outlook = monthOutlook({ expenses: [make('2027-01-12', 10000)], budget: 80000, today: '2027-01-20', currency: 'EUR', stay })
    expect(outlook.daysLeft).toBe(6)
    // 100 € en 10 jours de présence, sur 15 jours de séjour ce mois-ci.
    expect(outlook.projection).toBe(15000)
  })

  it('met de côté les dépenses fixes à venir', () => {
    const expenses = [make('2027-01-03', 10000)]
    const outlook = monthOutlook({ expenses, budget: 80000, today: '2027-01-22', currency: 'EUR', reserved: 40000 })
    expect(outlook.left).toBe(70000)
    expect(outlook.leftToday).toBe(3000)
    expect(outlook.projection).toBe(Math.round(40000 + (10000 / 22) * 31))
  })

  it('ignore les autres mois', () => {
    expect(monthOutlook({ expenses: [make('2026-12-31', 5000)], budget: 80000, today: '2027-01-04', currency: 'EUR' }).spent).toBe(0)
  })
})

it('donne la même réponse en euros et en livres, même si le taux a bougé', () => {
  const rate = 60
  const lira = (date: string, amount: number, then: number): Expense => ({
    ...make(date, amount),
    currency: 'TRY',
    rates: { TRY: then },
  })
  const expenses = toReference([lira('2027-01-03', 1000000, 50), lira('2027-01-12', 800000, 55)], 'EUR', { TRY: rate })
  const inEuros = monthOutlook({ expenses, budget: 80000, today: '2027-01-22', currency: 'EUR' })
  const inLira = monthOutlook({ expenses, budget: 80000 * rate, today: '2027-01-22', currency: 'TRY' })
  // Un centime d'euro près, l'arrondi de la division.
  expect(Math.abs(inLira.leftToday - convert(inEuros.leftToday, 'EUR', 'TRY', { TRY: rate }))).toBeLessThanOrEqual(rate)
  expect(inLira.left).toBe(convert(inEuros.left, 'EUR', 'TRY', { TRY: rate }))
})
