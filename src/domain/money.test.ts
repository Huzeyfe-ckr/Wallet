import { describe, expect, it } from 'vitest'
import { formatMoney, parseAmount } from './money'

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
