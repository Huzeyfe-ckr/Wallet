import type { AppData } from '../state/reducer'
import { emptyData } from '../state/reducer'
import { CATEGORIES } from './categories'
import { DEFAULT_RATES, isCurrency } from './currencies'
import type { Budget, CategoryId, CustomCategory, Expense, Income, Rates, Recurring, Settings, Stay } from './types'

/** Version du format enregistré. À augmenter si un champ change de sens. */
export const SCHEMA_VERSION = 2

type Fields = Record<string, unknown>

const isObject = (value: unknown): value is Fields =>
  typeof value === 'object' && value !== null && !Array.isArray(value)
const isAmount = (value: unknown): value is number => Number.isSafeInteger(value) && (value as number) > 0
const isRate = (value: unknown): value is number => Number.isFinite(value) && (value as number) > 0

export function isDate(value: unknown): value is string {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const date = new Date(`${value}T00:00:00Z`)
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value)
}

/** Écarte les taux illisibles : celui du jour prendra leur place. */
function parseRates(value: unknown): Rates {
  if (!isObject(value)) return {}
  return Object.fromEntries(Object.entries(value).filter(([key, rate]) => isCurrency(key) && isRate(rate))) as Rates
}

type IsCategory = (value: unknown) => value is CategoryId

function parseCategory(value: unknown): CustomCategory | null {
  if (!isObject(value)) return null
  const { id, label, kind, icon } = value
  if (typeof id !== 'string' || typeof label !== 'string' || !label.trim()) return null
  return { id, label, kind: kind === 'besoin' ? 'besoin' : 'envie', icon: typeof icon === 'string' ? icon : 'etiquette' }
}

function parseExpense(value: unknown, isCategoryId: IsCategory): Expense | null {
  if (!isObject(value)) return null
  const { id, date, amount, currency, rates, category, note } = value
  if (typeof id !== 'string' || !isDate(date) || !isAmount(amount)) return null
  if (!isCurrency(currency) || !isObject(rates) || !isCategoryId(category)) return null
  return { id, date, amount, currency, rates: parseRates(rates), category, note: typeof note === 'string' ? note : '' }
}

function parseIncome(value: unknown): Income | null {
  if (!isObject(value)) return null
  const { id, date, amount, currency, rates, label } = value
  if (typeof id !== 'string' || !isDate(date) || !isAmount(amount)) return null
  if (!isCurrency(currency) || !isObject(rates)) return null
  return { id, date, amount, currency, rates: parseRates(rates), label: typeof label === 'string' ? label : '' }
}

function parseRecurring(value: unknown, isCategoryId: IsCategory): Recurring | null {
  if (!isObject(value)) return null
  const { id, note, amount, currency, category, start, lastMonth } = value
  if (typeof id !== 'string' || !isAmount(amount) || !isCurrency(currency)) return null
  if (!isCategoryId(category) || !isDate(start)) return null
  if (lastMonth !== null && !isDate(`${lastMonth}-01`)) return null
  return {
    id,
    note: typeof note === 'string' ? note : '',
    amount,
    currency,
    category,
    start,
    lastMonth: lastMonth as string | null,
  }
}

/** Des dates absentes ou incohérentes se ressaisissent : pas de quoi bloquer l'app. */
function parseStay(value: unknown): Stay | null {
  if (!isObject(value) || !isDate(value.start) || !isDate(value.end) || value.start > value.end) return null
  return { start: value.start, end: value.end }
}

function parseBudget(value: unknown, isCategoryId: IsCategory): Budget | null {
  if (value === undefined) return emptyData.budget
  if (!isObject(value) || !isCurrency(value.currency) || !isObject(value.amounts)) return null
  const entries = Object.entries(value.amounts)
  if (!entries.every(([id, amount]) => isCategoryId(id) && isAmount(amount))) return null
  return { currency: value.currency, amounts: Object.fromEntries(entries) as Record<CategoryId, number> }
}

function parseSettings(value: unknown): Settings {
  const defaults = emptyData.settings
  if (!isObject(value)) return defaults
  return {
    display: isCurrency(value.display) ? value.display : defaults.display,
    rates: { ...DEFAULT_RATES, ...parseRates(value.rates) },
    ratesDate: isDate(value.ratesDate) ? value.ratesDate : defaults.ratesDate,
    bankRates: parseRates(value.bankRates),
  }
}

/** Lit une liste ; une seule ligne invalide rend toute la liste invalide. */
function parseList<T>(value: unknown, parse: (item: unknown) => T | null): T[] | null {
  if (value === undefined) return []
  if (!Array.isArray(value)) return null
  const items = value.map(parse)
  return items.includes(null) ? null : (items as T[])
}

/** La version 1 ne connaissait qu'un taux : le nombre de livres pour 1 euro. */
function fromVersion1(value: Fields): Fields {
  const upgrade = (item: unknown) =>
    isObject(item) && isRate(item.rate) ? { ...item, rates: { TRY: item.rate } } : item
  const list = (items: unknown) => (Array.isArray(items) ? items.map(upgrade) : items)
  const settings = upgrade(value.settings)
  return {
    ...value,
    version: SCHEMA_VERSION,
    expenses: list(value.expenses),
    incomes: list(value.incomes),
    settings: isObject(settings) ? { ...settings, ratesDate: settings.rateDate } : settings,
  }
}

/** Vérifie des données venues de l'extérieur. `null` : illisibles, ne rien écraser. */
export function parseAppData(input: unknown): AppData | null {
  if (!isObject(input)) return null
  const value = input.version === 1 ? fromVersion1(input) : input
  if (value.version !== SCHEMA_VERSION) return null
  const categories = parseList(value.categories, parseCategory)
  if (!categories) return null
  const ids = new Set([...CATEGORIES, ...categories].map(({ id }) => id))
  const isCategoryId = (id: unknown): id is CategoryId => ids.has(id as CategoryId)
  const expenses = parseList(value.expenses, (item) => parseExpense(item, isCategoryId))
  const incomes = parseList(value.incomes, parseIncome)
  const recurring = parseList(value.recurring, (item) => parseRecurring(item, isCategoryId))
  const budget = parseBudget(value.budget, isCategoryId)
  if (!expenses || !incomes || !recurring || !budget) return null
  return {
    ...(value.demo === true && { demo: true }),
    categories,
    expenses,
    budget,
    incomes,
    recurring,
    stay: parseStay(value.stay),
    settings: parseSettings(value.settings),
  }
}

export function serialize(data: AppData): string {
  return JSON.stringify({ version: SCHEMA_VERSION, ...data })
}
