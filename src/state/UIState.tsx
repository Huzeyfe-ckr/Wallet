import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { Dialog } from '../components/Dialog'
import { ExpenseForm, type ExpenseDraft, type Prefill } from '../components/ExpenseForm'
import { freezeRates } from '../domain/money'
import type { Expense } from '../domain/types'
import { useApp } from './AppState'

interface Toast {
  message: string
  undo?: () => void
}

interface UIState {
  /** Ouvre le formulaire, vide, avec une dépense à modifier ou un montant déjà connu. */
  openExpense: (expense?: Expense, prefill?: Prefill) => void
  notify: (toast: Toast) => void
}

const Context = createContext<UIState | null>(null)

const TOAST_DURATION = 6000

export function UIProvider({ children }: { children: ReactNode }) {
  const { data, dispatch, rates } = useApp()
  const [form, setForm] = useState<{ expense?: Expense; prefill?: Prefill } | null>(null)
  const [toast, setToast] = useState<Toast | null>(null)

  const openExpense = useCallback(
    (expense?: Expense, prefill?: Prefill) => setForm({ expense, prefill }),
    [],
  )
  const value = useMemo(() => ({ openExpense, notify: setToast }), [openExpense])

  useEffect(() => {
    if (!toast) return
    const timer = setTimeout(() => setToast(null), TOAST_DURATION)
    return () => clearTimeout(timer)
  }, [toast])

  function save(input: ExpenseDraft) {
    const draft = { ...input, rates: freezeRates(input.rates, input.currency, data.budget.currency) }
    const edited = form?.expense
    if (edited) dispatch({ type: 'expense/update', expense: { ...edited, ...draft } })
    else dispatch({ type: 'expense/add', expense: { ...draft, id: crypto.randomUUID() } })
    setToast({ message: edited ? 'Dépense modifiée' : 'Dépense enregistrée' })
    setForm(null)
  }

  function remove(expense: Expense) {
    dispatch({ type: 'expense/remove', id: expense.id })
    setToast({ message: 'Dépense supprimée', undo: () => dispatch({ type: 'expense/add', expense }) })
    setForm(null)
  }

  const edited = form?.expense
  return (
    <Context value={value}>
      {children}
      {form && (
        <Dialog title={edited ? 'Modifier la dépense' : 'Nouvelle dépense'} onClose={() => setForm(null)}>
          <ExpenseForm
            rates={rates}
            initial={edited}
            prefill={form.prefill}
            onSubmit={save}
            onCancel={() => setForm(null)}
            onDelete={edited && (() => remove(edited))}
          />
        </Dialog>
      )}
      <div className="toast-zone" role="status">
        {toast && (
          <div className="toast">
            <span>{toast.message}</span>
            {toast.undo && (
              <button
                type="button"
                onClick={() => {
                  toast.undo?.()
                  setToast(null)
                }}
              >
                Annuler
              </button>
            )}
          </div>
        )}
      </div>
    </Context>
  )
}

export function useUI(): UIState {
  const state = useContext(Context)
  if (!state) throw new Error('useUI doit être appelé dans <UIProvider>')
  return state
}
