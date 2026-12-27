import { DEFAULT_RATES } from './currencies'
import type { Currency, Expense, Rates } from './types'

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

/** « $ » désigne aussi le dollar canadien : seules ces devises gardent leur symbole court. */
const SHORT_SYMBOLS: readonly Currency[] = ['TRY', 'EUR', 'USD', 'GBP']

const formatters = new Map<string, Intl.NumberFormat>()

function formatterFor(currency: Currency, round: boolean): Intl.NumberFormat {
  const key = `${currency}-${round}`
  let formatter = formatters.get(key)
  if (!formatter) {
    const currencyDisplay = SHORT_SYMBOLS.includes(currency) ? 'narrowSymbol' : 'symbol'
    const style = { style: 'currency', currency, currencyDisplay } as const
    // Le yen n'a pas de centimes ; le dinar en a trois, on en garde deux.
    const usual = new Intl.NumberFormat('fr-FR', style).resolvedOptions().maximumFractionDigits ?? 2
    const digits = round ? 0 : Math.min(usual, 2)
    formatter = new Intl.NumberFormat('fr-FR', {
      ...style,
      minimumFractionDigits: digits,
      maximumFractionDigits: digits,
    })
    formatters.set(key, formatter)
  }
  return formatter
}

/** Affiche des centimes en monnaie. `round` masque les centimes. */
export function formatMoney(amount: number, currency: Currency = 'TRY', round = false): string {
  return formatterFor(currency, round).format(amount / 100)
}

export function symbolOf(currency: Currency): string {
  const parts = formatterFor(currency, true).formatToParts(0)
  return parts.find(({ type }) => type === 'currency')?.value ?? currency
}

/** Unités pour 1 euro, lues dans la première table qui connaît la devise. */
function rateOf(currency: Currency, tables: readonly Rates[]): number {
  if (currency === 'EUR') return 1
  return tables.find((table) => table[currency])?.[currency] ?? DEFAULT_RATES[currency] ?? 1
}

/** Combien de `to` pour 1 `from`. Les premières tables passent avant les suivantes. */
export function rateBetween(from: Currency, to: Currency, ...tables: Rates[]): number {
  return rateOf(to, tables) / rateOf(from, tables)
}

/** Convertit des centimes en passant par l'euro. */
export function convert(amount: number, from: Currency, to: Currency, ...tables: Rates[]): number {
  if (from === to) return amount
  return Math.round((amount * rateOf(to, tables)) / rateOf(from, tables))
}

/** Garde les seuls taux utiles à une saisie : sa devise, celle du budget et la livre. */
export function freezeRates(rates: Rates, ...currencies: Currency[]): Rates {
  const kept = new Set([...currencies, 'TRY'].filter((currency) => currency !== 'EUR'))
  return Object.fromEntries([...kept].map((currency) => [currency, rateOf(currency, [rates])]))
}

/**
 * Valeur d'une saisie dans une devise, aux taux figés ce jour-là. `today` sert
 * pour une devise que la saisie n'avait pas retenue.
 */
export function valueIn(
  entry: Pick<Expense, 'amount' | 'currency' | 'rates'>,
  currency: Currency,
  today: Rates = DEFAULT_RATES,
): number {
  return convert(entry.amount, entry.currency, currency, entry.rates, today)
}

const wide = new Intl.NumberFormat('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
const precise = new Intl.NumberFormat('fr-FR', { maximumSignificantDigits: 5 })

/** « 1 € = 55,17 ₺ ». Un petit taux garde plus de chiffres : « 1 ₺ = 0,018126 € ». */
export function formatRate(from: Currency, to: Currency, ...tables: Rates[]): string {
  const rate = rateBetween(from, to, ...tables)
  return `1 ${symbolOf(from)} = ${(rate >= 10 ? wide : precise).format(rate)} ${symbolOf(to)}`
}
