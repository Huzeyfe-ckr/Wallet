import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, it, vi } from 'vitest'
import { BudgetForm } from './BudgetForm'

afterEach(cleanup)

it('répartit un total, accepte un ajustement et enregistre', async () => {
  const onSubmit = vi.fn()
  render(<BudgetForm budget={{ currency: 'EUR', amounts: {} }} rates={{ TRY: 50 }} onSubmit={onSubmit} onCancel={vi.fn()} />)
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
  render(
    <BudgetForm budget={{ currency: 'EUR', amounts: { courses: 10000 } }} rates={{ TRY: 50 }} onSubmit={vi.fn()} onCancel={vi.fn()} />,
  )
  await userEvent.click(screen.getByLabelText('₺'))
  expect((screen.getByLabelText(/^Courses/) as HTMLInputElement).value).toBe('5000')
})
