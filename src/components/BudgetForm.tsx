import { Plus } from 'lucide-react'
import { useId, useRef, useState, type FormEvent } from 'react'
import { redistribute, suggestBudget, sumAmounts, type Amounts } from '../domain/budget'
import type { Category } from '../domain/categories'
import { convert, formatInput, formatMoney, parseAmount } from '../domain/money'
import type { Budget, CategoryId, Currency, Rates } from '../domain/types'
import { useApp } from '../state/AppState'
import { CategoryEditor } from './CategoryEditor'
import { CategoryIcon } from './CategoryIcon'
import { CurrencySwitch } from './CurrencySwitch'

type Inputs = Record<CategoryId, string>

const toInputs = (amounts: Amounts): Inputs =>
  Object.fromEntries(Object.entries(amounts).map(([id, amount]) => [id, amount > 0 ? formatInput(amount) : '']))

function toAmounts(inputs: Inputs, categories: readonly Category[]): Amounts {
  const amounts: Amounts = {}
  for (const { id } of categories) {
    const amount = parseAmount(inputs[id] ?? '')
    if (amount !== null) amounts[id] = amount
  }
  return amounts
}

/** Un budget déjà créé montre 0 pour les postes sans argent ; un budget neuf reste vide. */
function initialInputs(budget: Budget, categories: readonly Category[]): Inputs {
  if (sumAmounts(budget.amounts) === 0) return {}
  return { ...Object.fromEntries(categories.map(({ id }) => [id, '0'])), ...toInputs(budget.amounts) }
}

const isZero = (input = '') => /^\s*0?\s*$/.test(input)

/** Un champ vide ou à zéro veut dire « pas de budget » ; tout autre texte illisible est une erreur. */
const isInvalid = (input = '') => !/^[\s0.,]*$/.test(input) && parseAmount(input) === null

/** Dernier partage fait, pour l'expliquer et pouvoir y renoncer. */
interface Spread {
  text: string
  before?: Inputs
}

interface Props {
  budget: Budget
  rates: Rates
  onSubmit: (budget: Budget) => void
  onCancel: () => void
}

export function BudgetForm({ budget, rates, onSubmit, onCancel }: Props) {
  const id = useId()
  const { categories, dispatch } = useApp()
  const [creating, setCreating] = useState(false)
  const [currency, setCurrency] = useState(budget.currency)
  const [total, setTotal] = useState('')
  const [inputs, setInputs] = useState(() => initialInputs(budget, categories))
  const [spread, setSpread] = useState<Spread | null>(null)
  /** Poste en cours de saisie, avec son montant d'avant. */
  const editing = useRef<{ id: CategoryId; amount: number } | null>(null)
  const amounts = toAmounts(inputs, categories)
  const parsedTotal = parseAmount(total)
  const hasError = Object.values(inputs).some(isInvalid)

  function changeCurrency(next: Currency) {
    const converted = Object.fromEntries(
      // Arrondi à l'unité : un budget au centime n'aide personne.
      Object.entries(amounts).map(([key, amount]) => [key, Math.round(convert(amount, currency, next, rates) / 100) * 100]),
    )
    setInputs({ ...inputs, ...toInputs(converted) })
    setCurrency(next)
    setSpread(null)
  }

  function suggest(sum: number) {
    // Un poste laissé à 0 ne reçoit rien.
    const ids = categories.map(({ id }) => id).filter((key) => inputs[key]?.trim() !== '0')
    setInputs({ ...inputs, ...toInputs(suggestBudget(sum, ids)) })
    setSpread(null)
  }

  /** Partage le montant qu'avait le poste en cours, s'il vient de passer à zéro. */
  function shareFreed(next: Inputs): Inputs {
    const from = editing.current
    if (!from || from.amount === 0 || !isZero(next[from.id])) return next
    editing.current = { ...from, amount: 0 }
    const emptied = { ...next, [from.id]: '0' }
    const label = categories.find((category) => category.id === from.id)?.label
    const shared = redistribute({ ...toAmounts(next, categories), [from.id]: from.amount }, from.id)
    if (!shared) {
      setSpread({ text: 'Aucun autre poste ne peut recevoir ce montant : le total baisse.' })
      return emptied
    }
    setSpread({
      text: `${formatMoney(from.amount, currency, true)} de ${label} partagés entre les autres postes.`,
      before: emptied,
    })
    return { ...emptied, ...toInputs(shared) }
  }

  function change(key: CategoryId, value: string) {
    const next = { ...inputs, [key]: value }
    // « 0 » partage tout de suite. Un champ vidé attend : on tape peut-être un autre montant.
    setInputs(value.trim() === '0' ? shareFreed(next) : next)
  }

  function submit(event: FormEvent) {
    event.preventDefault()
    if (hasError) return
    onSubmit({ currency, amounts: toAmounts(shareFreed(inputs), categories) })
  }

  return (
    <form className="form" onSubmit={submit} noValidate>
      <div className="inline-form">
        <div className="field">
          <label htmlFor={`${id}-total`}>Total par mois</label>
          <input
            id={`${id}-total`}
            data-autofocus
            inputMode="decimal"
            autoComplete="off"
            placeholder={String(Math.round(convert(800, 'EUR', currency, rates) / 100) * 100)}
            value={total}
            onChange={(event) => setTotal(event.target.value)}
          />
        </div>
        <CurrencySwitch label="Devise du budget" value={currency} onChange={changeCurrency} />
        <button
          type="button"
          className="button"
          disabled={parsedTotal === null}
          onClick={() => parsedTotal !== null && suggest(parsedTotal)}
        >
          Répartir
        </button>
      </div>
      <p className="muted">« Répartir » propose un point de départ. Ajuste ensuite chaque ligne à ta situation.</p>

      <div className="stack">
        {categories.map((category) => (
          <div className="budget-input" key={category.id}>
            <span className="list-icon">
              <CategoryIcon category={category} />
            </span>
            <label htmlFor={`${id}-${category.id}`}>
              {category.label}
              <br />
              <span className="muted">{category.hint}</span>
            </label>
            <input
              id={`${id}-${category.id}`}
              inputMode="decimal"
              autoComplete="off"
              placeholder="0"
              value={inputs[category.id] ?? ''}
              onFocus={() => (editing.current = { id: category.id, amount: amounts[category.id] ?? 0 })}
              onChange={(event) => change(category.id, event.target.value)}
              onBlur={() => setInputs(shareFreed(inputs))}
              aria-invalid={isInvalid(inputs[category.id])}
            />
          </div>
        ))}
        {creating ? (
          <CategoryEditor
            onCancel={() => setCreating(false)}
            onSave={(category) => {
              dispatch({ type: 'category/save', category })
              setCreating(false)
            }}
          />
        ) : (
          <button type="button" className="button" onClick={() => setCreating(true)}>
            <Plus size={18} aria-hidden /> Nouvelle catégorie
          </button>
        )}
        <div className="budget-total">
          <p className="total-line">
            <span>Total</span>
            <span>{formatMoney(sumAmounts(amounts), currency)}</span>
          </p>
          <div className="spread-note muted">
            <p role="status">
              {spread?.text ?? 'Mets un poste à 0 : son montant se partage entre les autres, sauf logement et factures.'}
            </p>
            {spread?.before && (
              <button
                type="button"
                className="text-button"
                onClick={() => {
                  setInputs(spread.before!)
                  setSpread(null)
                }}
              >
                Ne pas partager
              </button>
            )}
          </div>
        </div>
      </div>
      {hasError && (
        <p className="error" role="alert">
          Un des montants n’est pas un nombre. Corrige le champ entouré en rouge.
        </p>
      )}

      <div className="form-actions">
        <button type="button" className="button" onClick={onCancel}>
          Annuler
        </button>
        <button type="submit" className="button primary">
          Enregistrer le budget
        </button>
      </div>
    </form>
  )
}
