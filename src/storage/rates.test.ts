import { afterEach, expect, it, vi } from 'vitest'
import { fetchRates } from './rates'

const respond = (body: unknown, status = 200) =>
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(JSON.stringify(body), { status })))

afterEach(() => vi.unstubAllGlobals())

it('lit les taux des monnaies et laisse le reste de côté', async () => {
  respond([
    { date: '2026-12-27', base: 'EUR', quote: 'TRY', rate: 55.169 },
    { date: '2026-12-27', base: 'EUR', quote: 'USD', rate: 1.0695 },
    { date: '2026-12-27', base: 'EUR', quote: 'EUR', rate: 1 },
    { date: '2026-12-27', base: 'EUR', quote: 'BTC', rate: 0.00002 },
    { date: '2026-12-27', base: 'EUR', quote: 'GBP', rate: 'x' },
    null,
  ])
  expect(await fetchRates()).toEqual({ TRY: 55.169, USD: 1.0695 })
})

it.each([
  ['une réponse vide', [], 200],
  ['un taux absurde', [{ date: '2026-12-27', quote: 'TRY', rate: 0 }], 200],
  ['une panne', {}, 503],
])('échoue proprement face à %s', async (_, body, status) => {
  respond(body, status)
  await expect(fetchRates()).rejects.toThrow()
})
