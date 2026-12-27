import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { todayISO } from '../domain/dates'
import { ExpenseForm } from './ExpenseForm'

afterEach(cleanup)

describe('ExpenseForm', () => {
  it('enregistre un montant, une catégorie, la date du jour et une note', async () => {
    const onSubmit = vi.fn()
    render(<ExpenseForm onSubmit={onSubmit} />)
    await userEvent.type(screen.getByLabelText('Montant'), '85,50')
    await userEvent.click(screen.getByLabelText('Courses'))
    await userEvent.type(screen.getByLabelText(/Note/), ' Migros ')
    await userEvent.click(screen.getByRole('button', { name: 'Enregistrer la dépense' }))
    expect(onSubmit).toHaveBeenCalledWith({ amount: 8550, category: 'courses', date: todayISO(), note: 'Migros' })
  })

  it('explique ce qui manque et n’enregistre rien', async () => {
    const onSubmit = vi.fn()
    render(<ExpenseForm onSubmit={onSubmit} />)
    await userEvent.click(screen.getByRole('button', { name: 'Enregistrer la dépense' }))
    expect(screen.getByText(/montant supérieur à zéro/)).toBeTruthy()
    expect(screen.getByText('Choisis une catégorie.')).toBeTruthy()
    expect(onSubmit).not.toHaveBeenCalled()
  })
})
