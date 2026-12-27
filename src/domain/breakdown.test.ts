import { expect, it } from 'vitest'
import { CATEGORIES } from './categories'
import { breakdown } from './breakdown'
import type { Expense } from './types'

const make = (date: string, amount: number, category: Expense['category']): Expense => ({
  id: date + category,
  date,
  amount,
  currency: 'EUR',
  rates: { TRY: 55 },
  category,
  note: '',
})

it('trie les catégories et sépare besoins et envies', () => {
  const result = breakdown(
    [
      make('2027-01-02', 1000, 'loisirs'),
      make('2027-01-03', 3000, 'courses'),
      make('2026-12-03', 500, 'courses'),
    ],
    '2027-01',
    'EUR',
    CATEGORIES,
  )
  expect(result).toMatchObject({ total: 4000, besoins: 3000, envies: 1000 })
  expect(result.categories.map(({ category, share, previous }) => [category.id, share, previous])).toEqual([
    ['courses', 0.75, 500],
    ['loisirs', 0.25, 0],
  ])
})

it('supporte un mois vide', () => {
  expect(breakdown([], '2027-01', 'EUR', CATEGORIES)).toEqual({ total: 0, besoins: 0, envies: 0, categories: [] })
})
