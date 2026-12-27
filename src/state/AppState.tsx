import { createContext, useContext, useEffect, useMemo, useReducer, useState, type Dispatch, type ReactNode } from 'react'
import { decode, load, save, STORAGE_KEY } from '../storage/local'
import { reducer, type Action, type AppData } from './reducer'

interface AppState {
  data: AppData
  dispatch: Dispatch<Action>
  /** Des données existaient au démarrage mais n'ont pas pu être lues. */
  unreadable: boolean
  /** Le navigateur refuse d'enregistrer. */
  saveFailed: boolean
}

const Context = createContext<AppState | null>(null)

export function AppProvider({ children }: { children: ReactNode }) {
  const [loaded] = useState(() => load())
  const [data, dispatch] = useReducer(reducer, loaded.data)
  const [saveFailed, setSaveFailed] = useState(false)

  useEffect(() => {
    // Rien n'a changé depuis le chargement : on n'écrit pas.
    if (data !== loaded.data) setSaveFailed(!save(data))
  }, [data, loaded])

  // Deux onglets ouverts : le second suit le premier au lieu de l'écraser.
  useEffect(() => {
    function follow(event: StorageEvent) {
      if (event.key !== STORAGE_KEY || event.newValue === null) return
      const next = decode(event.newValue)
      if (next) dispatch({ type: 'data/replace', data: next })
    }
    window.addEventListener('storage', follow)
    return () => window.removeEventListener('storage', follow)
  }, [])

  const value = useMemo(
    () => ({ data, dispatch, unreadable: loaded.unreadable, saveFailed }),
    [data, loaded, saveFailed],
  )
  return <Context value={value}>{children}</Context>
}

export function useApp(): AppState {
  const state = useContext(Context)
  if (!state) throw new Error('useApp doit être appelé dans <AppProvider>')
  return state
}
