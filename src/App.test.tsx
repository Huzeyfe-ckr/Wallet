import { act, cleanup, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { App } from './App'
import { todayISO } from './domain/dates'
import { createDemo } from './domain/demo'
import { save } from './storage/local'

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
  expect(screen.getByRole('link', { name: 'Cüzdan' })).toBeTruthy()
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
    ['reglages', 'Réglages'],
  ] as const) {
    goTo(route)
    expect(screen.getByRole('heading', { level: 1, name: title })).toBeTruthy()
  }
  goTo('')
  expect(screen.getByRole('heading', { name: 'Jusqu’au retour' })).toBeTruthy()
})
