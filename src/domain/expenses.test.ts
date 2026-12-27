import { describe, expect, it } from 'vitest'
import { CATEGORIES } from './categories'
import { filterExpenses, groupByDay, listMonths } from './expenses'
import type { Expense } from './types'

const make = (id: string, date: string, extra: Partial<Expense> = {}): Expense => ({
  id,
  date,
  amount: 1000,
  currency: 'TRY',
  rates: { TRY: 55 },
  category: 'courses',
  note: '',
  ...extra,
})

const expenses = [
  make('a', '2027-01-04', { note: 'Café Işık', category: 'restaurants' }),
  make('b', '2027-01-04'),
  make('c', '2027-02-01', { category: 'transport' }),
]
const ids = (list: Expense[]) => list.map((expense) => expense.id)

describe('filterExpenses', () => {
  it('filtre par mois et par catégorie', () => {
    expect(ids(filterExpenses(expenses, { month: '2027-01' }, CATEGORIES))).toEqual(['a', 'b'])
    expect(ids(filterExpenses(expenses, { month: '2027-01', category: 'courses' }, CATEGORIES))).toEqual(['b'])
  })

  it('cherche sans tenir compte des accents français et turcs', () => {
    expect(ids(filterExpenses(expenses, { text: 'cafe isik' }, CATEGORIES))).toEqual(['a'])
    expect(ids(filterExpenses(expenses, { text: 'TRANSPORT' }, CATEGORIES))).toEqual(['c'])
  })
})

it('groupe par jour, du plus récent au plus ancien', () => {
  const days = groupByDay(expenses)
  expect(days.map((day) => day.date)).toEqual(['2027-02-01', '2027-01-04'])
  expect(ids(days[1]!.expenses)).toEqual(['b', 'a'])
})

it('liste les mois utilisés', () => {
  expect(listMonths(expenses)).toEqual(['2027-02', '2027-01'])
})
