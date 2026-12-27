import type { AppData } from '../state/reducer'
import { emptyData } from '../state/reducer'
import { isCategoryId } from './categories'
import type { Budget, Currency, Expense, Settings } from './types'

/** Version du format enregistré. À augmenter si un champ change de sens. */
export const SCHEMA_VERSION = 1

type Fields = Record<string, unknown>

const isObject = (value: unknown): value is Fields =>
  typeof value === 'object' && value !== null && !Array.isArray(value)
const isCurrency = (value: unknown): value is Currency => value === 'TRY' || value === 'EUR'
const isAmount = (value: unknown): value is number => Number.isSafeInteger(value) && (value as number) > 0
const isRate = (value: unknown): value is number => Number.isFinite(value) && (value as number) > 0

export function isDate(value: unknown): value is string {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const date = new Date(`${value}T00:00:00Z`)
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value)
}

function parseExpense(value: unknown): Expense | null {
  if (!isObject(value)) return null
  const { id, date, amount, currency, rate, category, note } = value
  if (typeof id !== 'string' || !isDate(date) || !isAmount(amount)) return null
  if (!isCurrency(currency) || !isRate(rate) || !isCategoryId(category)) return null
  return { id, date, amount, currency, rate, category, note: typeof note === 'string' ? note : '' }
}

function parseBudget(value: unknown): Budget | null {
  if (value === undefined) return emptyData.budget
  if (!isObject(value) || !isCurrency(value.currency) || !isObject(value.amounts)) return null
  const entries = Object.entries(value.amounts)
  if (!entries.every(([id, amount]) => isCategoryId(id) && isAmount(amount))) return null
  return { currency: value.currency, amounts: Object.fromEntries(entries) }
}

function parseSettings(value: unknown): Settings {
  const defaults = emptyData.settings
  if (!isObject(value)) return defaults
  return {
    display: isCurrency(value.display) ? value.display : defaults.display,
    rate: isRate(value.rate) ? value.rate : defaults.rate,
    rateDate: isDate(value.rateDate) ? value.rateDate : defaults.rateDate,
  }
}

/** Lit une liste ; une seule ligne invalide rend toute la liste invalide. */
function parseList<T>(value: unknown, parse: (item: unknown) => T | null): T[] | null {
  if (value === undefined) return []
  if (!Array.isArray(value)) return null
  const items = value.map(parse)
  return items.includes(null) ? null : (items as T[])
}

/** Vérifie des données venues de l'extérieur. `null` : illisibles, ne rien écraser. */
export function parseAppData(value: unknown): AppData | null {
  if (!isObject(value) || value.version !== SCHEMA_VERSION) return null
  const expenses = parseList(value.expenses, parseExpense)
  const budget = parseBudget(value.budget)
  if (!expenses || !budget) return null
  return { expenses, budget, settings: parseSettings(value.settings) }
}

export function serialize(data: AppData): string {
  return JSON.stringify({ version: SCHEMA_VERSION, ...data })
}
