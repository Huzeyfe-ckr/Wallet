import { render, screen } from '@testing-library/react'
import { expect, it } from 'vitest'
import { App } from './App'

it('invite à créer un budget au premier lancement', () => {
  render(<App />)
  expect(screen.getByRole('link', { name: 'Cüzdan' })).toBeTruthy()
  expect(screen.getByText('Fixe ton budget du mois')).toBeTruthy()
})
