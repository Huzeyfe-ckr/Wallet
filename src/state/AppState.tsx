import { createContext, useContext, useMemo, useReducer, type Dispatch, type ReactNode } from 'react'
import { emptyData, reducer, type Action, type AppData } from './reducer'

interface AppState {
  data: AppData
  dispatch: Dispatch<Action>
}

const Context = createContext<AppState | null>(null)

export function AppProvider({ children, initial = emptyData }: { children: ReactNode; initial?: AppData }) {
  const [data, dispatch] = useReducer(reducer, initial)
  const value = useMemo(() => ({ data, dispatch }), [data])
  return <Context value={value}>{children}</Context>
}

export function useApp(): AppState {
  const state = useContext(Context)
  if (!state) throw new Error('useApp doit être appelé dans <AppProvider>')
  return state
}
