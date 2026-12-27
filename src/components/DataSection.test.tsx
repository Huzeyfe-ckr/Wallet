import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, expect, it } from 'vitest'
import { createDemo } from '../domain/demo'
import { serialize } from '../domain/schema'
import { AppProvider } from '../state/AppState'
import { UIProvider } from '../state/UIState'
import { load, save } from '../storage/local'
import { DataSection } from './DataSection'

const mine = createDemo('2027-03-15')
const file = (content: string) => new File([content], 'sauvegarde.json', { type: 'application/json' })

beforeEach(() => {
  // jsdom n'implémente pas l'ouverture des fenêtres modales.
  HTMLDialogElement.prototype.showModal = function () {
    this.setAttribute('open', '')
  }
  HTMLDialogElement.prototype.close = function () {
    this.removeAttribute('open')
  }
  localStorage.clear()
  save(mine)
  render(
    <AppProvider>
      <UIProvider>
        <DataSection />
      </UIProvider>
    </AppProvider>,
  )
})
afterEach(cleanup)

it('refuse un fichier invalide sans toucher aux données', async () => {
  const before = load().data
  await userEvent.upload(screen.getByLabelText('Sauvegarde'), file('{"version":1,"expenses":[{"id":3}]}'))
  expect((await screen.findByRole('alert')).textContent).toContain('n’ont pas changé')
  expect(load().data).toEqual(before)
})

it('restaure après confirmation, puis annule', async () => {
  const other = { ...mine, recurring: [], expenses: mine.expenses.slice(0, 2) }
  await userEvent.upload(screen.getByLabelText('Sauvegarde'), file(serialize(other)))
  expect(await screen.findByText(/Elle contient 2 dépenses/)).toBeTruthy()
  await userEvent.click(screen.getAllByRole('button', { name: 'Restaurer' }).at(-1)!)
  expect(load().data.expenses).toHaveLength(2)
  await userEvent.click(screen.getByRole('button', { name: 'Annuler' }))
  expect(load().data.expenses.length).toBeGreaterThanOrEqual(mine.expenses.length)
})
