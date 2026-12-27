import { describe, expect, it } from 'vitest'
import { cumulative } from './series'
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
