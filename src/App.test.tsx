import { act, cleanup, render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { App } from './App'
import { todayISO } from './domain/dates'
import { createDemo } from './domain/demo'
import { load, save } from './storage/local'

function goTo(route: string) {
  act(() => {
    window.location.hash = `#/${route}`
    window.dispatchEvent(new HashChangeEvent('hashchange'))
  })
}

beforeEach(() => {
  localStorage.clear()
  window.location.hash = ''
  // Les navigateurs récents renvoient une promesse, jsdom non.
  window.scrollTo = vi.fn(() => Promise.resolve()) as unknown as typeof window.scrollTo
})
afterEach(cleanup)

it('invite à créer un budget au premier lancement', () => {
  render(<App />)
  expect(screen.getByRole('link', { name: 'Wallet' })).toBeTruthy()
  expect(screen.getByText('Commence par ton budget')).toBeTruthy()
})

it('ouvre chaque page avec des données, puis revient à l’accueil', () => {
  save(createDemo(todayISO()))
  render(<App />)
  expect(screen.getByRole('heading', { name: 'Dépenses cumulées' })).toBeTruthy()
  for (const [route, title] of [
    ['budget', 'Budget'],
    ['depenses', 'Dépenses'],
    ['analyses', 'Analyses'],
    ['convertir', 'Convertir'],
    ['reglages', 'Réglages'],
  ] as const) {
    goTo(route)
    expect(screen.getByRole('heading', { level: 1, name: title })).toBeTruthy()
  }
  goTo('')
  expect(screen.getByRole('heading', { name: 'Jusqu’au retour' })).toBeTruthy()
})

it('relit les taux du jour au lancement et les enregistre', async () => {
  const demo = createDemo(todayISO())
  save({ ...demo, settings: { ...demo.settings, ratesDate: '2026-01-01' } })
  const quotes = [{ quote: 'TRY', rate: 61 }, { quote: 'USD', rate: 1.2 }]
  const online = vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response(JSON.stringify(quotes)))
  render(<App />)
  await waitFor(() => expect(load().data.settings).toMatchObject({ ratesDate: todayISO() }))
  expect(load().data.settings.rates).toMatchObject({ TRY: 61, USD: 1.2 })
  expect(online).toHaveBeenCalledTimes(1)
  online.mockRestore()
})
