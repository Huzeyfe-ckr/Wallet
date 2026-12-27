import type { Currency, Expense } from './types'

/**
 * Lit un montant tapé à la main et le rend en centimes, ou `null` s'il est
 * invalide. Accepte les écritures française (1 250,50) et turque (1.250,50).
 */
export function parseAmount(input: string): number | null {
  const text = input.replace(/[\s\u00a0\u202f]/g, '')
  if (!/^\d[\d.,]*$/.test(text)) return null

  const lastSeparator = Math.max(text.lastIndexOf('.'), text.lastIndexOf(','))
  const decimals = lastSeparator === -1 ? '' : text.slice(lastSeparator + 1)
  // Trois chiffres après le séparateur : c'est un séparateur de milliers.
  const hasDecimals = lastSeparator !== -1 && decimals.length <= 2
  if (lastSeparator !== -1 && decimals.length > 3) return null

  const whole = (hasDecimals ? text.slice(0, lastSeparator) : text).replace(/[.,]/g, '')
  const cents = hasDecimals ? decimals.padEnd(2, '0') : '00'
  const amount = Number(whole) * 100 + Number(cents)
  return Number.isSafeInteger(amount) && amount > 0 ? amount : null
}

/** Remet des centimes dans un champ de saisie : 8550 devient « 85,50 ». */
export function formatInput(amount: number): string {
  return (amount / 100).toFixed(amount % 100 === 0 ? 0 : 2).replace('.', ',')
}

const formatters = new Map<string, Intl.NumberFormat>()

/** Affiche des centimes en monnaie. `round` masque les centimes. */
export function formatMoney(amount: number, currency: Currency = 'TRY', round = false): string {
  const key = `${currency}-${round}`
  let formatter = formatters.get(key)
  if (!formatter) {
    const digits = round ? 0 : 2
    formatter = new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency,
      currencyDisplay: 'narrowSymbol',
      minimumFractionDigits: digits,
      maximumFractionDigits: digits,
    })
    formatters.set(key, formatter)
  }
  return formatter.format(amount / 100)
}

/** Convertit des centimes. `rate` : livres turques pour 1 euro. */
export function convert(amount: number, from: Currency, to: Currency, rate: number): number {
  if (from === to) return amount
  return Math.round(from === 'EUR' ? amount * rate : amount / rate)
}

/** Valeur d'une dépense dans une devise, au taux figé le jour de la saisie. */
export function valueIn(entry: Pick<Expense, 'amount' | 'currency' | 'rate'>, currency: Currency): number {
  return convert(entry.amount, entry.currency, currency, entry.rate)
}

const rateFormat = new Intl.NumberFormat('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

export function formatRate(rate: number): string {
  return `1 € = ${rateFormat.format(rate)} ₺`
}
