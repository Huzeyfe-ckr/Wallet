import type { CategoryId } from './types'

export interface Category {
  id: CategoryId
  label: string
  /** Précise ce que la catégorie contient, pour choisir vite. */
  hint: string
  kind: 'besoin' | 'envie'
}

export const CATEGORIES: readonly Category[] = [
  { id: 'courses', label: 'Courses', hint: 'supermarché, pazar, bakkal', kind: 'besoin' },
  { id: 'restaurants', label: 'Restos et cafés', hint: 'déjeuner, thé, livraison', kind: 'envie' },
  { id: 'logement', label: 'Logement', hint: 'loyer, caution, charges', kind: 'besoin' },
  { id: 'factures', label: 'Factures', hint: 'électricité, gaz, internet, mobile', kind: 'besoin' },
  { id: 'transport', label: 'Transport', hint: 'métro, dolmuş, taxi, bus', kind: 'besoin' },
  { id: 'loisirs', label: 'Loisirs', hint: 'sorties, musées, voyages', kind: 'envie' },
  { id: 'achats', label: 'Achats', hint: 'vêtements, maison, cadeaux', kind: 'envie' },
  { id: 'sante', label: 'Santé', hint: 'pharmacie, médecin, assurance', kind: 'besoin' },
  { id: 'divers', label: 'Divers', hint: 'tout le reste', kind: 'envie' },
]

const byId = new Map(CATEGORIES.map((category) => [category.id, category]))

export function getCategory(id: CategoryId): Category {
  return byId.get(id)!
}

export function isCategoryId(value: unknown): value is CategoryId {
  return byId.has(value as CategoryId)
}
