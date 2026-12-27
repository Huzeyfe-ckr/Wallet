import { describe, expect, it } from 'vitest'
import { convert, formatInput, formatMoney, parseAmount, valueIn } from './money'

describe('parseAmount', () => {
  it.each([
    ['12', 1200],
    ['12,5', 1250],
    ['12.50', 1250],
    ['1 250,50', 125050],
    ['1.250,50', 125050],
    ['1.250', 125000],
    ['1.250.000', 125000000],
    ['0,99', 99],
  ])('lit %s', (input, expected) => {
    expect(parseAmount(input)).toBe(expected)
  })

  it.each(['', '0', '0,00', '-5', 'abc', '12,3456', ','])('refuse « %s »', (input) => {
    expect(parseAmount(input)).toBeNull()
  })
})

it('affiche les livres et les euros', () => {
  expect(formatMoney(125050).replace(/\s/g, ' ')).toBe('1 250,50 ₺')
  expect(formatMoney(125050, 'EUR', true).replace(/\s/g, ' ')).toBe('1 251 €')
})

describe('convert', () => {
  it('passe d’une devise à l’autre', () => {
    expect(convert(1000, 'EUR', 'TRY', 55)).toBe(55000)
    expect(convert(55000, 'TRY', 'EUR', 55)).toBe(1000)
  })

  it('ne touche pas au montant si la devise est la même', () => {
    expect(convert(12345, 'TRY', 'TRY', 55)).toBe(12345)
  })

  it('utilise le taux figé de la dépense', () => {
    expect(valueIn({ amount: 50000, currency: 'TRY', rate: 50 }, 'EUR')).toBe(1000)
  })
})

it('remet un montant dans le champ sans le changer', () => {
  for (const amount of [8550, 12000, 99, 125005]) expect(parseAmount(formatInput(amount))).toBe(amount)
})
