import { FALLBACK } from '../domain/categories'
import { DEFAULT_RATES, DEFAULT_RATES_DATE } from '../domain/currencies'
import { freezeRates } from '../domain/money'
import { applyRecurring } from '../domain/recurring'
import type { Budget, Currency, CustomCategory, Expense, Income, ISODate, Rates, Recurring, Settings, Stay } from '../domain/types'

export interface AppData {
  /** Vrai tant que l'app montre les données d'exemple. */
  demo?: true
  /** Catégories créées par l'utilisateur, en plus de celles de l'app. */
  categories: CustomCategory[]
  expenses: Expense[]
  budget: Budget
  incomes: Income[]
  recurring: Recurring[]
  stay: Stay | null
  settings: Settings
}

export const emptyData: AppData = {
  categories: [],
  expenses: [],
  budget: { currency: 'EUR', amounts: {} },
  incomes: [],
  recurring: [],
  stay: null,
  settings: { display: 'EUR', rates: DEFAULT_RATES, ratesDate: DEFAULT_RATES_DATE, bankRates: {} },
}

/** Taux à appliquer aujourd'hui : celui de la banque, s'il est connu, remplace celui lu en ligne. */
export const currentRates = ({ rates, bankRates }: Settings): Rates => ({ ...rates, ...bankRates })

export type Action =
  | { type: 'expense/add'; expense: Expense }
  | { type: 'expense/update'; expense: Expense }
  | { type: 'expense/remove'; id: string }
  | { type: 'category/save'; category: CustomCategory }
  | { type: 'category/remove'; id: string }
  | { type: 'budget/set'; budget: Budget }
  | { type: 'income/save'; income: Income }
  | { type: 'income/remove'; id: string }
  | { type: 'recurring/save'; recurring: Recurring }
  | { type: 'recurring/remove'; id: string }
  | { type: 'recurring/apply'; today: ISODate }
  | { type: 'stay/set'; stay: Stay }
  | { type: 'data/replace'; data: AppData }
  | { type: 'rates/read'; rates: Rates; today: ISODate }
  | { type: 'settings/update'; settings: Partial<Settings> }

export function reducer(data: AppData, action: Action): AppData {
  switch (action.type) {
    case 'expense/add':
      return { ...data, expenses: [...data.expenses, action.expense] }
    case 'expense/update':
      return {
        ...data,
        expenses: data.expenses.map((expense) => (expense.id === action.expense.id ? action.expense : expense)),
      }
    case 'expense/remove':
      return { ...data, expenses: data.expenses.filter((expense) => expense.id !== action.id) }
    case 'category/save': {
      const { category } = action
      const exists = data.categories.some(({ id }) => id === category.id)
      const categories = exists
        ? data.categories.map((item) => (item.id === category.id ? category : item))
        : [...data.categories, category]
      return { ...data, categories }
    }
    case 'category/remove': {
      // Dépenses, dépenses fixes et budget passent dans Divers : aucun total ne change.
      const move = <T extends { category: string }>(items: T[]) =>
        items.map((item) => (item.category === action.id ? { ...item, category: FALLBACK.id } : item))
      const { [action.id]: freed = 0, ...amounts } = data.budget.amounts
      if (freed > 0) amounts[FALLBACK.id] = (amounts[FALLBACK.id] ?? 0) + freed
      return {
        ...data,
        categories: data.categories.filter(({ id }) => id !== action.id),
        expenses: move(data.expenses),
        recurring: move(data.recurring),
        budget: { ...data.budget, amounts },
      }
    }
    case 'budget/set':
      return { ...data, budget: action.budget }
    case 'income/save':
      return { ...data, incomes: [...data.incomes.filter(({ id }) => id !== action.income.id), action.income] }
    case 'income/remove':
      return { ...data, incomes: data.incomes.filter(({ id }) => id !== action.id) }
    case 'recurring/save':
      return {
        ...data,
        recurring: [...data.recurring.filter(({ id }) => id !== action.recurring.id), action.recurring],
      }
    case 'recurring/remove':
      return { ...data, recurring: data.recurring.filter(({ id }) => id !== action.id) }
    case 'recurring/apply': {
      const rates = currentRates(data.settings)
      const ratesFor = (currency: Currency) => freezeRates(rates, currency, data.budget.currency)
      const due = applyRecurring(data.recurring, action.today, ratesFor, data.stay)
      // Rien d'échu : on rend le même objet pour ne pas relancer d'enregistrement.
      if (due.expenses.length === 0) return data
      return { ...data, expenses: [...data.expenses, ...due.expenses], recurring: due.recurring }
    }
    case 'stay/set':
      return { ...data, stay: action.stay }
    case 'data/replace':
      return action.data
    case 'rates/read': {
      // Une devise absente de la réponse garde son dernier taux connu.
      const rates = { ...data.settings.rates, ...action.rates }
      return { ...data, settings: { ...data.settings, rates, ratesDate: action.today } }
    }
    case 'settings/update':
      return { ...data, settings: { ...data.settings, ...action.settings } }
  }
}
