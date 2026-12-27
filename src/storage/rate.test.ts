import { afterEach, expect, it, vi } from 'vitest'
import { fetchRate } from './rate'

const respond = (body: unknown, status = 200) =>
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(JSON.stringify(body), { status })))

afterEach(() => vi.unstubAllGlobals())

it('lit le taux et sa date', async () => {
  respond([{ date: '2026-12-27', base: 'EUR', quote: 'TRY', rate: 55.169 }])
  expect(await fetchRate()).toEqual({ rate: 55.17, date: '2026-12-27' })
})

it.each([
  ['une réponse vide', [], 200],
  ['un taux absurde', [{ date: '2026-12-27', quote: 'TRY', rate: 0 }], 200],
  ['une panne', {}, 503],
])('échoue proprement face à %s', async (_, body, status) => {
  respond(body, status)
  await expect(fetchRate()).rejects.toThrow()
})
