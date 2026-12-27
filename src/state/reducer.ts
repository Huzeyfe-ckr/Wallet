import type { Expense, Settings } from '../domain/types'

export interface AppData {
  expenses: Expense[]
  settings: Settings
}

export const emptyData: AppData = {
  expenses: [],
  // Taux relevé sur frankfurter.dev le 27/12/2026, à ajuster dans les réglages.
  settings: { display: 'EUR', rate: 55.17, rateDate: '2026-12-27' },
}

export type Action =
  | { type: 'expense/add'; expense: Expense }
  | { type: 'settings/update'; settings: Partial<Settings> }

export function reducer(data: AppData, action: Action): AppData {
  switch (action.type) {
    case 'expense/add':
      return { ...data, expenses: [...data.expenses, action.expense] }
    case 'settings/update':
      return { ...data, settings: { ...data.settings, ...action.settings } }
  }
}
