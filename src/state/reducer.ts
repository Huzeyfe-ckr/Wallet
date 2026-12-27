import type { Expense } from '../domain/types'

export interface AppData {
  expenses: Expense[]
}

export const emptyData: AppData = { expenses: [] }

export type Action = { type: 'expense/add'; expense: Expense }

export function reducer(data: AppData, action: Action): AppData {
  switch (action.type) {
    case 'expense/add':
      return { ...data, expenses: [...data.expenses, action.expense] }
  }
}
