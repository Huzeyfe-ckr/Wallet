import { describe, expect, it } from 'vitest'
import { CATEGORIES, withCustom } from './categories'
import { cumulative, monthlyTotals, withoutFixed } from './series'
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

describe('cumulative', () => {
  const points = cumulative(
    [make('2027-02-10', 700), make('2027-03-01', 100), make('2027-03-03', 50), make('2027-03-03', 25)],
    '2027-03',
    '2027-03-04',
    'EUR',
  )

  it('additionne jour après jour et s’arrête à aujourd’hui', () => {
    expect(points).toHaveLength(31)
    expect(points.slice(0, 5).map((point) => point.current)).toEqual([100, 100, 175, 175, null])
  })

  it('garde le total du mois précédent quand il est plus court', () => {
    expect(points[8]!.previous).toBe(0)
    expect(points[30]!.previous).toBe(700)
  })
})

describe('monthlyTotals', () => {
  it('garde les mois vides et sépare besoins et envies', () => {
    const expenses = [make('2026-12-10', 300), make('2027-02-10', 200, 'loisirs'), make('2027-02-11', 50)]
    expect(monthlyTotals(expenses, '2027-02', 3, 'EUR', CATEGORIES)).toEqual([
      { month: '2026-12', besoins: 300, envies: 0, total: 300 },
      { month: '2027-01', besoins: 0, envies: 0, total: 0 },
      { month: '2027-02', besoins: 50, envies: 200, total: 250 },
    ])
  })
})

it('écarte le loyer et les factures', () => {
  const expenses = [make('2027-02-01', 400, 'logement'), make('2027-02-01', 20), make('2027-02-01', 30, 'factures')]
  expect(withoutFixed(expenses).map(({ amount }) => amount)).toEqual([20])
})

it('range une catégorie personnelle dans le type choisi', () => {
  const categories = withCustom([{ id: 'perso-1', label: 'Études', kind: 'besoin', icon: 'etudes' }])
  const expense = make('2027-02-03', 700, 'perso-1')
  expect(monthlyTotals([expense], '2027-02', 1, 'EUR', categories)[0]).toMatchObject({ besoins: 700, envies: 0 })
})
