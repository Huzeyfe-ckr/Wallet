import { createContext, useContext, useEffect, useMemo, useReducer, useRef, useState, type Dispatch, type ReactNode } from 'react'
import { todayISO } from '../domain/dates'
import type { ISODate } from '../domain/types'
import { decode, load, save, STORAGE_KEY } from '../storage/local'
import { reducer, type Action, type AppData } from './reducer'

interface AppState {
  data: AppData
  dispatch: Dispatch<Action>
  /** Date du jour ; suit le passage de minuit quand l'app reste ouverte. */
  today: ISODate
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
  const saved = useRef(loaded.data)

  const [today, setToday] = useState(() => todayISO())

  useEffect(() => {
    const refresh = () => setToday(todayISO())
    document.addEventListener('visibilitychange', refresh)
    return () => document.removeEventListener('visibilitychange', refresh)
  }, [])

  useEffect(() => {
    // Rien n'a changé depuis la dernière écriture : on n'écrit pas.
    if (data === saved.current) return
    saved.current = data
    // Demande au navigateur de ne pas effacer ces données pour faire de la place.
    void navigator.storage?.persist?.()
    setSaveFailed(!save(data))
  }, [data])

  // Ajoute les dépenses fixes arrivées à échéance, au lancement et à minuit passé.
  useEffect(() => {
    dispatch({ type: 'recurring/apply', today })
  }, [data.recurring, data.stay, today])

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
    () => ({ data, dispatch, today, unreadable: loaded.unreadable, saveFailed }),
    [data, today, loaded, saveFailed],
  )
  return <Context value={value}>{children}</Context>
}

export function useApp(): AppState {
  const state = useContext(Context)
  if (!state) throw new Error('useApp doit être appelé dans <AppProvider>')
  return state
}
