import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { todayISO } from '../domain/dates'
import { ExpenseForm } from './ExpenseForm'

afterEach(cleanup)

describe('ExpenseForm', () => {
  it('enregistre un montant, une catégorie, la date du jour et une note', async () => {
    const onSubmit = vi.fn()
    render(<ExpenseForm rates={{ TRY: 55 }} onSubmit={onSubmit} />)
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
    render(<ExpenseForm rates={{ TRY: 50 }} onSubmit={vi.fn()} />)
    await userEvent.click(screen.getByLabelText('€'))
    await userEvent.type(screen.getByLabelText('Montant'), '10')
    expect(screen.getByText(/Soit 500,00/)).toBeTruthy()
  })

  it('accepte une devise de la liste complète', async () => {
    const onSubmit = vi.fn()
    render(<ExpenseForm rates={{ TRY: 50, USD: 1.25 }} onSubmit={onSubmit} />)
    await userEvent.selectOptions(screen.getByLabelText('Devise du montant, liste complète'), 'USD')
    await userEvent.type(screen.getByLabelText('Montant'), '10')
    expect(screen.getByText(/Soit 8,00/)).toBeTruthy()
    await userEvent.click(screen.getByLabelText('Loisirs'))
    await userEvent.click(screen.getByRole('button', { name: 'Enregistrer la dépense' }))
    expect(onSubmit.mock.calls[0]![0]).toMatchObject({ amount: 1000, currency: 'USD' })
  })

  it('explique ce qui manque et n’enregistre rien', async () => {
    const onSubmit = vi.fn()
    render(<ExpenseForm rates={{ TRY: 55 }} onSubmit={onSubmit} />)
    await userEvent.click(screen.getByRole('button', { name: 'Enregistrer la dépense' }))
    expect(screen.getByText(/montant supérieur à zéro/)).toBeTruthy()
    expect(screen.getByText('Choisis une catégorie.')).toBeTruthy()
    expect(onSubmit).not.toHaveBeenCalled()
  })
})
