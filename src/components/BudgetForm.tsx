import { Plus } from 'lucide-react'
import { useId, useState, type FormEvent } from 'react'
import { suggestBudget, sumAmounts, type Amounts } from '../domain/budget'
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

/** Un champ vide ou à zéro veut dire « pas de budget » ; tout autre texte illisible est une erreur. */
const isInvalid = (input = '') => !/^[\s0.,]*$/.test(input) && parseAmount(input) === null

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
  const [inputs, setInputs] = useState(() => toInputs(budget.amounts))
  const amounts = toAmounts(inputs, categories)
  const parsedTotal = parseAmount(total)
  const hasError = Object.values(inputs).some(isInvalid)

  function changeCurrency(next: Currency) {
    const converted = Object.fromEntries(
      // Arrondi à l'unité : un budget au centime n'aide personne.
      Object.entries(amounts).map(([key, amount]) => [key, Math.round(convert(amount, currency, next, rates) / 100) * 100]),
    )
    setInputs(toInputs(converted))
    setCurrency(next)
  }

  function submit(event: FormEvent) {
    event.preventDefault()
    if (hasError) return
    onSubmit({ currency, amounts })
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
          onClick={() => parsedTotal !== null && setInputs(toInputs(suggestBudget(parsedTotal)))}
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
              onChange={(event) => setInputs({ ...inputs, [category.id]: event.target.value })}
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
        <p className="total-line">
          <span>Total</span>
          <span>{formatMoney(sumAmounts(amounts), currency)}</span>
        </p>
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
