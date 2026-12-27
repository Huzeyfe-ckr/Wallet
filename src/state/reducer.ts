import { applyRecurring } from '../domain/recurring'
import type { Budget, Expense, Income, ISODate, Recurring, Settings, Stay } from '../domain/types'

export interface AppData {
  /** Vrai tant que l'app montre les données d'exemple. */
  demo?: true
  expenses: Expense[]
  budget: Budget
  incomes: Income[]
  recurring: Recurring[]
  stay: Stay | null
  settings: Settings
}

export const emptyData: AppData = {
  expenses: [],
  budget: { currency: 'EUR', amounts: {} },
  incomes: [],
  recurring: [],
  stay: null,
  // Taux relevé sur frankfurter.dev le 27/12/2026, à ajuster dans les réglages.
  settings: { display: 'EUR', rate: 55.17, rateDate: '2026-12-27' },
}

export type Action =
  | { type: 'expense/add'; expense: Expense }
  | { type: 'expense/update'; expense: Expense }
  | { type: 'expense/remove'; id: string }
  | { type: 'budget/set'; budget: Budget }
  | { type: 'income/save'; income: Income }
  | { type: 'income/remove'; id: string }
  | { type: 'recurring/save'; recurring: Recurring }
  | { type: 'recurring/remove'; id: string }
  | { type: 'recurring/apply'; today: ISODate }
  | { type: 'stay/set'; stay: Stay }
  | { type: 'data/replace'; data: AppData }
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
      const due = applyRecurring(data.recurring, action.today, data.settings.rate, data.stay)
      // Rien d'échu : on rend le même objet pour ne pas relancer d'enregistrement.
      if (due.expenses.length === 0) return data
      return { ...data, expenses: [...data.expenses, ...due.expenses], recurring: due.recurring }
    }
    case 'stay/set':
      return { ...data, stay: action.stay }
    case 'data/replace':
      return action.data
    case 'settings/update':
      return { ...data, settings: { ...data.settings, ...action.settings } }
  }
}
