import type { Budget, Expense, Settings } from '../domain/types'

export interface AppData {
  expenses: Expense[]
  budget: Budget
  settings: Settings
}

export const emptyData: AppData = {
  expenses: [],
  budget: { currency: 'EUR', amounts: {} },
  // Taux relevé sur frankfurter.dev le 27/12/2026, à ajuster dans les réglages.
  settings: { display: 'EUR', rate: 55.17, rateDate: '2026-12-27' },
}

export type Action =
  | { type: 'expense/add'; expense: Expense }
  | { type: 'expense/update'; expense: Expense }
  | { type: 'expense/remove'; id: string }
  | { type: 'budget/set'; budget: Budget }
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
    case 'data/replace':
      return action.data
    case 'settings/update':
      return { ...data, settings: { ...data.settings, ...action.settings } }
  }
}
