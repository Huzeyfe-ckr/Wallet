import { describe, expect, it } from 'vitest'
import { CATEGORIES } from './categories'
import { findInsights } from './insights'
import type { Expense } from './types'

let next = 0
const make = (date: string, amount: number, category: Expense['category'] = 'courses'): Expense => ({
  id: String(next++),
  date,
  amount,
  currency: 'EUR',
  rates: { TRY: 50 },
  category,
  note: '',
})

const base = {
  categories: CATEGORIES,
  budget: {},
  month: '2027-03',
  today: '2027-03-10',
  currency: 'EUR' as const,
  rates: { TRY: 50 },
  stay: null,
  reserved: 0,
  format: (amount: number) => `${Math.round(amount / 100)} €`,
}
const find = (id: string, input: Partial<Parameters<typeof findInsights>[0]> & { expenses: Expense[] }) =>
  findInsights({ ...base, ...input }).find((insight) => insight.id === id)

describe('findInsights', () => {
  it('se tait sans données ou les premiers jours', () => {
    expect(findInsights({ ...base, expenses: [] })).toEqual([])
    expect(findInsights({ ...base, today: '2027-03-03', expenses: [make('2027-03-01', 90000)] })).toEqual([])
  })

  it('prévient quand une catégorie va dépasser, avec le rythme à tenir', () => {
    // 100 € en 10 jours : 310 € prévus pour 142 € de budget. Reste 42 € sur 21 jours.
    const insight = find('pace-courses', { expenses: [make('2027-03-02', 10000)], budget: { courses: 14200 } })
    expect(insight?.detail).toBe('À ce rythme, 310 € fin mars pour un budget de 142 €. Pour tenir : 2 € par jour.')
  })

  it('compare au mois dernier à la même date', () => {
    const expenses = [make('2027-02-05', 4000), make('2027-02-20', 9000), make('2027-03-05', 7000)]
    expect(find('rise', { expenses })?.detail).toBe('70 € contre 40 € le mois dernier à la même date.')
  })

  it('additionne les petites dépenses', () => {
    const expenses = Array.from({ length: 12 }, () => make('2027-03-04', 300, 'restaurants'))
    expect(find('small', { expenses })?.title).toBe('36 € en petites dépenses')
    expect(find('small', { expenses: expenses.slice(0, 5) })).toBeUndefined()
  })

  it('félicite quand la fin de mois tient dans le budget', () => {
    const insight = find('on-track', { expenses: [make('2027-03-02', 10000)], budget: { courses: 40000 } })
    expect(insight?.detail).toBe('Fin de mois prévue à 310 €, soit 90 € sous ton budget.')
  })
})
