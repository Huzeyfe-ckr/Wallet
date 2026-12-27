import { isCurrency } from '../domain/currencies'
import type { Rates } from '../domain/types'

/** Service public et sans clé. La requête ne contient aucune donnée de l'app. */
const URL = 'https://api.frankfurter.dev/v2/rates?base=EUR'
const TIMEOUT = 8000

/** Lit les taux de toutes les devises connues, pour 1 euro. */
export async function fetchRates(): Promise<Rates> {
  const response = await fetch(URL, { signal: AbortSignal.timeout(TIMEOUT) })
  if (!response.ok) throw new Error(`Réponse ${response.status} du service de change`)
  const body: unknown = await response.json()
  const rates: Record<string, number> = {}
  for (const item of Array.isArray(body) ? body : []) {
    const { quote, rate } = Object(item) as Record<string, unknown>
    // Le service donne aussi des cryptomonnaies et des métaux : l'app les ignore.
    if (quote === 'EUR' || !isCurrency(quote)) continue
    if (typeof rate === 'number' && Number.isFinite(rate) && rate > 0) rates[quote] = rate
  }
  if (!rates.TRY) throw new Error('Réponse inattendue du service de change')
  return rates
}
