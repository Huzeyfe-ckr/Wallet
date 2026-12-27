import { render, screen } from '@testing-library/react'
import { expect, it } from 'vitest'
import { App } from './App'

it('ouvre l’app sur une liste vide', () => {
  render(<App />)
  expect(screen.getByRole('link', { name: 'Cüzdan' })).toBeTruthy()
  expect(screen.getByText('Aucune dépense pour l’instant.')).toBeTruthy()
})
