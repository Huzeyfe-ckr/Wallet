import { emptyData, type AppData } from '../state/reducer'
import { suggestBudget } from './budget'
import { addDays, addMonths, countDays, firstDay, lastDay, monthOf } from './dates'
import type { CategoryId, Expense, Income, ISODate, Settings } from './types'

/** Générateur pseudo-aléatoire à graine fixe : l'exemple est le même à chaque essai. */
function createRandom(seed: number) {
  let state = seed
  return () => {
    state = (state + 0x6d2b79f5) | 0
    let t = Math.imul(state ^ (state >>> 15), 1 | state)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

interface Habit {
  category: CategoryId
  notes: string[]
  /** Probabilité par jour, en semaine puis le week-end. */
  chance: [week: number, weekend: number]
  /** Prix en livres. */
  price: [min: number, max: number]
}

/** Prix fictifs, choisis pour l'exemple : ce ne sont pas des relevés. */
const HABITS: Habit[] = [
  { category: 'courses', notes: ['Migros', 'Pazar', 'Bakkal', 'Şok'], chance: [0.3, 0.45], price: [280, 1300] },
  { category: 'restaurants', notes: ['Déjeuner', 'Çay et simit', 'Café', 'Dîner'], chance: [0.6, 0.8], price: [90, 620] },
  { category: 'transport', notes: ['İstanbulkart', 'Taxi', 'Dolmuş'], chance: [0.25, 0.2], price: [60, 420] },
  { category: 'loisirs', notes: ['Musée', 'Concert', 'Ferry et balade', 'Hammam'], chance: [0.04, 0.4], price: [250, 1900] },
  { category: 'achats', notes: ['Vêtements', 'Cadeaux', 'Maison'], chance: [0.04, 0.1], price: [400, 2800] },
  { category: 'sante', notes: ['Pharmacie'], chance: [0.02, 0.01], price: [150, 700] },
  { category: 'divers', notes: ['Laverie', 'Coiffeur'], chance: [0.05, 0.06], price: [120, 550] },
]

const MONTHLY: { id: string; day: string; category: CategoryId; note: string; price: number }[] = [
  { id: 'loyer', day: '01', category: 'logement', note: 'Loyer de la chambre', price: 19500 },
  { id: 'mobile', day: '05', category: 'factures', note: 'Internet et mobile', price: 950 },
  { id: 'energie', day: '12', category: 'factures', note: 'Électricité et gaz', price: 1250 },
]

const MONTHS_BEFORE = 3
const MONTHS_AFTER = 2

export function createDemo(today: ISODate, settings: Settings = emptyData.settings): AppData {
  const lira = settings.rates.TRY ?? 55
  const random = createRandom(2027)
  const month = monthOf(today)
  const start = firstDay(addMonths(month, -MONTHS_BEFORE))
  const end = lastDay(addMonths(month, MONTHS_AFTER))
  const expenses: Expense[] = []
  const incomes: Income[] = []
  const days = countDays(start, today)

  for (let index = 0; index < days; index++) {
    const date = addDays(start, index)
    const day = date.slice(8)
    const weekday = new Date(`${date}T00:00:00Z`).getUTCDay()
    const weekend = weekday === 0 || weekday === 6
    // La livre baisse un peu chaque jour, comme le vivrait la personne sur place.
    const rates = { TRY: Math.round((lira - (days - 1 - index) * 0.03) * 100) / 100 }
    const add = (category: CategoryId, note: string, price: number) =>
      expenses.push({
        id: `demo-${expenses.length}`,
        date,
        amount: price * 100,
        currency: 'TRY',
        rates,
        category,
        note,
      })

    for (const bill of MONTHLY) if (bill.day === day) add(bill.category, bill.note, bill.price)
    for (const { category, notes, chance, price } of HABITS) {
      if (random() >= chance[weekend ? 1 : 0]) continue
      const note = notes[Math.floor(random() * notes.length)]!
      add(category, note, Math.round((price[0] + random() ** 2 * (price[1] - price[0])) / 5) * 5)
    }
  }

  const income = (date: ISODate, euros: number, label: string) =>
    incomes.push({ id: `demo-income-${incomes.length}`, date, amount: euros * 100, currency: 'EUR', rates: { TRY: lira }, label })
  income(start, 1200, 'Économies de départ')
  for (let offset = -MONTHS_BEFORE; offset <= MONTHS_AFTER; offset++) {
    income(`${addMonths(month, offset)}-28`, 720, 'Gratification et bourse')
  }

  return {
    demo: true,
    categories: [],
    expenses,
    incomes,
    budget: { currency: 'EUR', amounts: { ...suggestBudget(90000), logement: 36000, courses: 14000 } },
    recurring: MONTHLY.map(({ id, day, category, note, price }) => ({
      id: `demo-${id}`,
      note,
      amount: price * 100,
      currency: 'TRY',
      category,
      start: `${start.slice(0, 7)}-${day}`,
      lastMonth: day <= today.slice(8) ? month : addMonths(month, -1),
    })),
    stay: { start, end },
    settings: { ...settings, display: 'EUR' },
  }
}
