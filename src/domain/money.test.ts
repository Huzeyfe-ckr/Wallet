import { describe, expect, it } from 'vitest'
import { convert, formatInput, formatMoney, formatRate, freezeRates, parseAmount, valueIn } from './money'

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

it('distingue les dollars et respecte les monnaies sans centimes', () => {
  expect(formatMoney(1250, 'USD').replace(/\s/g, ' ')).toBe('12,50 $')
  expect(formatMoney(1250, 'CAD').replace(/\s/g, ' ')).toBe('12,50 $CA')
  expect(formatMoney(125000, 'JPY').replace(/\s/g, ' ')).toBe('1 250 JPY')
})

it('écrit un taux dans les deux sens', () => {
  expect(formatRate('EUR', 'TRY', { TRY: 55.169 })).toBe('1 € = 55,17 ₺')
  expect(formatRate('TRY', 'EUR', { TRY: 50 })).toBe('1 ₺ = 0,02 €')
})

describe('convert', () => {
  it('passe d’une devise à l’autre', () => {
    expect(convert(1000, 'EUR', 'TRY', { TRY: 55 })).toBe(55000)
    expect(convert(55000, 'TRY', 'EUR', { TRY: 55 })).toBe(1000)
  })

  it('passe par l’euro entre deux autres devises', () => {
    expect(convert(1000, 'USD', 'TRY', { USD: 1.1, TRY: 55 })).toBe(50000)
  })

  it('ne touche pas au montant si la devise est la même', () => {
    expect(convert(12345, 'TRY', 'TRY', { TRY: 55 })).toBe(12345)
  })

  it('utilise le taux figé de la dépense, et celui du jour s’il manque', () => {
    const entry = { amount: 50000, currency: 'TRY', rates: { TRY: 50 } }
    const today = { TRY: 60, USD: 1.2 }
    expect(valueIn(entry, 'EUR', today)).toBe(1000)
    expect(valueIn(entry, 'USD', today)).toBe(1200)
  })

  it('ne fige que les taux utiles', () => {
    const today = { TRY: 55, USD: 1.1, GBP: 0.8, JPY: 170 }
    expect(freezeRates(today, 'USD', 'EUR')).toEqual({ TRY: 55, USD: 1.1 })
  })
})

it('remet un montant dans le champ sans le changer', () => {
  for (const amount of [8550, 12000, 99, 125005]) expect(parseAmount(formatInput(amount))).toBe(amount)
})
