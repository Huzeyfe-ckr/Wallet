import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { ReactElement } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { todayISO } from '../domain/dates'
import { AppProvider } from '../state/AppState'
import { load } from '../storage/local'
import { ExpenseForm } from './ExpenseForm'

beforeEach(() => localStorage.clear())
afterEach(cleanup)

const show = (form: ReactElement) => render(<AppProvider>{form}</AppProvider>)

describe('ExpenseForm', () => {
  it('enregistre un montant, une catégorie, la date du jour et une note', async () => {
    const onSubmit = vi.fn()
    show(<ExpenseForm rates={{ TRY: 55 }} onSubmit={onSubmit} />)
    await userEvent.type(screen.getByLabelText('Montant'), '85,50')
    await userEvent.click(screen.getByLabelText('Courses'))
    await userEvent.type(screen.getByLabelText(/Note/), ' Migros ')
    await userEvent.click(screen.getByRole('button', { name: 'Enregistrer la dépense' }))
    expect(onSubmit).toHaveBeenCalledWith({
      amount: 8550,
      currency: 'TRY',
      rates: { TRY: 55 },
      category: 'courses',
      date: todayISO(),
      note: 'Migros',
    })
  })

  it('montre la conversion pendant la saisie', async () => {
    show(<ExpenseForm rates={{ TRY: 50 }} onSubmit={vi.fn()} />)
    await userEvent.click(screen.getByLabelText('€'))
    await userEvent.type(screen.getByLabelText('Montant'), '10')
    expect(screen.getByText(/Soit 500,00/)).toBeTruthy()
  })

  it('accepte une devise de la liste complète', async () => {
    const onSubmit = vi.fn()
    show(<ExpenseForm rates={{ TRY: 50, USD: 1.25 }} onSubmit={onSubmit} />)
    await userEvent.selectOptions(screen.getByLabelText('Devise du montant, liste complète'), 'USD')
    await userEvent.type(screen.getByLabelText('Montant'), '10')
    expect(screen.getByText(/Soit 8,00/)).toBeTruthy()
    await userEvent.click(screen.getByLabelText('Loisirs'))
    await userEvent.click(screen.getByRole('button', { name: 'Enregistrer la dépense' }))
    expect(onSubmit.mock.calls[0]![0]).toMatchObject({ amount: 1000, currency: 'USD' })
  })

  it('crée une catégorie sans quitter la dépense, et la choisit', async () => {
    const onSubmit = vi.fn()
    show(<ExpenseForm rates={{ TRY: 55 }} onSubmit={onSubmit} />)
    await userEvent.type(screen.getByLabelText('Montant'), '30')
    await userEvent.click(screen.getByRole('button', { name: 'Nouvelle' }))
    await userEvent.type(screen.getByLabelText('Nom de la catégorie'), 'courses{Enter}')
    expect(screen.getByText('« courses » existe déjà.')).toBeTruthy()
    await userEvent.clear(screen.getByLabelText('Nom de la catégorie'))
    await userEvent.type(screen.getByLabelText('Nom de la catégorie'), 'Voyages{Enter}')
    expect(onSubmit).not.toHaveBeenCalled()
    const [created] = load().data.categories
    expect(created).toMatchObject({ label: 'Voyages', kind: 'envie' })
    await userEvent.click(screen.getByRole('button', { name: 'Enregistrer la dépense' }))
    expect(onSubmit.mock.calls[0]![0]).toMatchObject({ amount: 3000, category: created!.id })
  })

  it('explique ce qui manque et n’enregistre rien', async () => {
    const onSubmit = vi.fn()
    show(<ExpenseForm rates={{ TRY: 55 }} onSubmit={onSubmit} />)
    await userEvent.click(screen.getByRole('button', { name: 'Enregistrer la dépense' }))
    expect(screen.getByText(/montant supérieur à zéro/)).toBeTruthy()
    expect(screen.getByText('Choisis une catégorie.')).toBeTruthy()
    expect(onSubmit).not.toHaveBeenCalled()
  })
})
