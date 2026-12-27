import { parseAppData, serialize } from '../domain/schema'
import { emptyData, type AppData } from '../state/reducer'

export const STORAGE_KEY = 'cuzdan'
/** Copie de secours des données que l'app n'a pas su lire. */
export const RESCUE_KEY = 'cuzdan:illisible'

export interface Loaded {
  data: AppData
  /** Vrai si des données existaient mais n'ont pas pu être lues. */
  unreadable: boolean
}

export function decode(raw: string): AppData | null {
  try {
    return parseAppData(JSON.parse(raw))
  } catch {
    return null
  }
}

export function load(storage: Storage = localStorage): Loaded {
  const raw = storage.getItem(STORAGE_KEY)
  if (raw === null) return { data: emptyData, unreadable: false }
  const data = decode(raw)
  if (data) return { data, unreadable: false }
  storage.setItem(RESCUE_KEY, raw)
  return { data: emptyData, unreadable: true }
}

/** Rend `false` si le navigateur refuse d'écrire (stockage plein ou bloqué). */
export function save(data: AppData, storage: Storage = localStorage): boolean {
  try {
    storage.setItem(STORAGE_KEY, serialize(data))
    return true
  } catch {
    return false
  }
}
