import { describe, expect, it } from 'vitest'
import { budgetIn, budgetLevel, redistribute, spentByCategory, suggestBudget, sumAmounts } from './budget'
import type { Expense } from './types'

const make = (date: string, amount: number, category: Expense['category']): Expense => ({
  id: date + amount,
  date,
  amount,
  currency: 'TRY',
  rates: { TRY: 50 },
  category,
  note: '',
})

describe('suggestBudget', () => {
  it.each([80000, 100100, 33333, 5])('répartit %i sans rien perdre', (total) => {
    expect(sumAmounts(suggestBudget(total))).toBe(total)
  })

  it('donne la plus grande part au logement', () => {
    expect(suggestBudget(80000).logement).toBe(28000)
  })

  it('laisse de côté les postes écartés et accepte une catégorie perso', () => {
    const amounts = suggestBudget(100000, ['courses', 'loisirs', 'perso-1'])
    expect(Object.keys(amounts)).toEqual(['courses', 'loisirs', 'perso-1'])
    expect(sumAmounts(amounts)).toBe(100000)
  })
})

describe('redistribute', () => {
  const amounts = { logement: 35000, courses: 20000, loisirs: 10000, transport: 6000 }

  it('partage au prorata, sans toucher au loyer ni au total', () => {
    const next = redistribute(amounts, 'transport')!
    expect(next).toEqual({ logement: 35000, courses: 24000, loisirs: 12000 })
  })

  it.each([8550, 100, 99, 12345])('ne perd pas un centime en partageant %i', (transport) => {
    const before = { ...amounts, transport, achats: 3300, sante: 700 }
    expect(sumAmounts(redistribute(before, 'transport')!)).toBe(sumAmounts(before))
  })

  it('partage aussi un loyer supprimé', () => {
    // Parts exactes : 194,44 €, 97,22 € et 58,33 €. L'euro d'arrondi va à la première.
    expect(redistribute(amounts, 'logement')).toEqual({ courses: 39500, loisirs: 19700, transport: 11800 })
  })

  it('ne fait rien s’il n’y a rien à partager ou personne à qui donner', () => {
    expect(redistribute(amounts, 'sante')).toBeNull()
    expect(redistribute({ logement: 35000, courses: 10000 }, 'courses')).toBeNull()
  })
})

it('convertit le budget au taux du jour', () => {
  expect(budgetIn({ currency: 'EUR', amounts: { courses: 10000 } }, 'TRY', { TRY: 55 })).toEqual({ courses: 550000 })
})

it('additionne les dépenses du mois par catégorie', () => {
  const expenses = [
    make('2027-01-04', 5000, 'courses'),
    make('2027-01-20', 2500, 'courses'),
    make('2027-01-20', 1000, 'transport'),
    make('2027-02-01', 9900, 'courses'),
  ]
  expect(spentByCategory(expenses, '2027-01', 'EUR')).toEqual({ courses: 150, transport: 20 })
})

describe('budgetLevel', () => {
  it.each([
    [0, 100, 'ok'],
    [79, 100, 'ok'],
    [80, 100, 'proche'],
    [100, 100, 'atteint'],
    [130, 100, 'atteint'],
    [0, 0, 'ok'],
    [10, 0, 'atteint'],
  ])('%i dépensés sur %i : %s', (spent, budget, level) => {
    expect(budgetLevel('courses', spent, budget)).toBe(level)
  })

  it('n’alerte pas pour un loyer payé dans les limites', () => {
    expect(budgetLevel('logement', 100, 100)).toBe('ok')
    expect(budgetLevel('logement', 101, 100)).toBe('atteint')
  })
})
