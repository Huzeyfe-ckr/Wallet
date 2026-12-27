import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { ReactElement } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { AppProvider } from '../state/AppState'
import { BudgetForm } from './BudgetForm'

beforeEach(() => localStorage.clear())
afterEach(cleanup)

const show = (form: ReactElement) => render(<AppProvider>{form}</AppProvider>)

it('répartit un total, accepte un ajustement et enregistre', async () => {
  const onSubmit = vi.fn()
  show(<BudgetForm budget={{ currency: 'EUR', amounts: {} }} rates={{ TRY: 50 }} onSubmit={onSubmit} onCancel={vi.fn()} />)
  await userEvent.type(screen.getByLabelText('Total par mois'), '1000')
  await userEvent.click(screen.getByRole('button', { name: 'Répartir' }))
  const courses = screen.getByLabelText(/^Courses/)
  await userEvent.clear(courses)
  await userEvent.type(courses, '200')
  await userEvent.click(screen.getByRole('button', { name: 'Enregistrer le budget' }))
  const saved = onSubmit.mock.calls[0]![0]
  expect(saved.currency).toBe('EUR')
  expect(saved.amounts).toMatchObject({ logement: 35000, courses: 20000 })
})

it('convertit les montants quand la devise change', async () => {
  show(
    <BudgetForm budget={{ currency: 'EUR', amounts: { courses: 10000 } }} rates={{ TRY: 50 }} onSubmit={vi.fn()} onCancel={vi.fn()} />,
  )
  await userEvent.click(screen.getByLabelText('₺'))
  expect((screen.getByLabelText(/^Courses/) as HTMLInputElement).value).toBe('5000')
})

describe('un poste mis à zéro', () => {
  const amounts = { logement: 35000, courses: 20000, loisirs: 10000, transport: 6000 }
  const value = (name: RegExp) => (screen.getByLabelText(name) as HTMLInputElement).value
  const open = () => {
    const onSubmit = vi.fn()
    show(<BudgetForm budget={{ currency: 'EUR', amounts }} rates={{ TRY: 50 }} onSubmit={onSubmit} onCancel={vi.fn()} />)
    return onSubmit
  }

  it('partage son montant entre les autres, sans changer le total', async () => {
    const onSubmit = open()
    await userEvent.clear(screen.getByLabelText(/^Transport/))
    await userEvent.type(screen.getByLabelText(/^Transport/), '0')
    expect([value(/^Logement/), value(/^Courses/), value(/^Loisirs/)]).toEqual(['350', '240', '120'])
    expect(screen.getByText(/60 € de Transport partagés/)).toBeTruthy()
    await userEvent.click(screen.getByRole('button', { name: 'Enregistrer le budget' }))
    expect(onSubmit.mock.calls[0]![0].amounts).toEqual({ logement: 35000, courses: 24000, loisirs: 12000 })
  })

  it('laisse le choix de ne pas partager', async () => {
    open()
    await userEvent.clear(screen.getByLabelText(/^Transport/))
    await userEvent.type(screen.getByLabelText(/^Transport/), '0')
    await userEvent.click(screen.getByRole('button', { name: 'Ne pas partager' }))
    expect([value(/^Courses/), value(/^Loisirs/), value(/^Transport/)]).toEqual(['200', '100', '0'])
  })

  it('attend la sortie du champ quand on l’efface, pour laisser taper un autre montant', async () => {
    open()
    const transport = screen.getByLabelText(/^Transport/)
    await userEvent.clear(transport)
    expect(value(/^Courses/)).toBe('200')
    await userEvent.type(transport, '45')
    await userEvent.tab()
    expect([value(/^Courses/), value(/^Transport/)]).toEqual(['200', '45'])
    await userEvent.clear(transport)
    await userEvent.tab()
    expect([value(/^Courses/), value(/^Loisirs/), value(/^Transport/)]).toEqual(['230', '115', '0'])
  })

  it('partage aussi quand on valide avec Entrée un champ effacé', async () => {
    const onSubmit = open()
    await userEvent.clear(screen.getByLabelText(/^Transport/))
    await userEvent.keyboard('{Enter}')
    expect(onSubmit.mock.calls[0]![0].amounts).toEqual({ logement: 35000, courses: 24000, loisirs: 12000 })
  })

  it('reste à zéro quand on répartit un nouveau total', async () => {
    open()
    await userEvent.clear(screen.getByLabelText(/^Logement/))
    await userEvent.type(screen.getByLabelText(/^Logement/), '0')
    await userEvent.type(screen.getByLabelText('Total par mois'), '900')
    await userEvent.click(screen.getByRole('button', { name: 'Répartir' }))
    expect(value(/^Logement/)).toBe('0')
    expect(screen.getByText(/^900,00/)).toBeTruthy()
  })
})
