import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, expect, it } from 'vitest'
import { AppProvider } from '../state/AppState'
import { emptyData } from '../state/reducer'
import { UIProvider } from '../state/UIState'
import { load, save } from '../storage/local'
import { ConverterPage } from './ConverterPage'

beforeEach(() => {
  localStorage.clear()
  const { settings } = emptyData
  save({ ...emptyData, settings: { ...settings, rates: { ...settings.rates, TRY: 50, USD: 1.25 } } })
  render(
    <AppProvider>
      <UIProvider>
        <ConverterPage />
      </UIProvider>
    </AppProvider>,
  )
})
afterEach(cleanup)

const result = () => document.querySelector('.result')?.textContent?.replace(/\s/g, ' ')

it('suit la saisie, change de devise et échange les deux', async () => {
  expect(result()).toBe('5 000,00 ₺')
  await userEvent.selectOptions(screen.getByLabelText('Vers'), 'USD')
  await userEvent.clear(screen.getByLabelText('Montant'))
  await userEvent.type(screen.getByLabelText('Montant'), '8')
  expect(result()).toBe('10,00 $')
  await userEvent.click(screen.getByRole('button', { name: 'Échanger les devises' }))
  expect(result()).toBe('6,40 €')
})

it('échange les devises quand on choisit deux fois la même', async () => {
  await userEvent.selectOptions(screen.getByLabelText('De'), 'TRY')
  expect((screen.getByLabelText('Vers') as HTMLSelectElement).value).toBe('EUR')
  expect(result()).toBe('2,00 €')
})

it('transforme le montant en dépense', async () => {
  await userEvent.selectOptions(screen.getByLabelText('De'), 'USD')
  await userEvent.click(screen.getByRole('button', { name: /en dépense/ }))
  await userEvent.click(screen.getByLabelText('Achats'))
  await userEvent.click(screen.getByRole('button', { name: 'Enregistrer la dépense' }))
  expect(load().data.expenses).toMatchObject([{ amount: 10000, currency: 'USD', rates: { USD: 1.25, TRY: 50 } }])
})
