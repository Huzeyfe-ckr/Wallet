import { isDate } from '../domain/schema'
import type { ISODate } from '../domain/types'

/** Service public et sans clé. La requête ne contient aucune donnée de l'app. */
const URL = 'https://api.frankfurter.dev/v2/rates?base=EUR&quotes=TRY'
const TIMEOUT = 8000

export interface DailyRate {
  rate: number
  date: ISODate
}

export async function fetchRate(): Promise<DailyRate> {
  const response = await fetch(URL, { signal: AbortSignal.timeout(TIMEOUT) })
  if (!response.ok) throw new Error(`Réponse ${response.status} du service de change`)
  const body: unknown = await response.json()
  const entry = Array.isArray(body) ? body.find((item) => item?.quote === 'TRY') : undefined
  if (!entry || typeof entry.rate !== 'number' || !(entry.rate > 0) || !isDate(entry.date)) {
    throw new Error('Réponse inattendue du service de change')
  }
  return { rate: Math.round(entry.rate * 100) / 100, date: entry.date }
}
