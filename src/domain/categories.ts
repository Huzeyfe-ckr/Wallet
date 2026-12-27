import type { CategoryId, CustomCategory } from './types'

export interface Category {
  id: CategoryId
  label: string
  /** Précise ce que la catégorie contient, pour choisir vite. */
  hint: string
  kind: 'besoin' | 'envie'
  /** Payé en une fois dans le mois : on ne le projette pas jour par jour. */
  fixed?: boolean
  /** Icône choisie pour une catégorie personnelle. */
  icon?: string
}

/** Reçoit ce qui n'a pas, ou plus, de catégorie. */
export const FALLBACK: Category = { id: 'divers', label: 'Divers', hint: 'tout le reste', kind: 'envie' }

/** Catégories fournies avec l'app. */
export const CATEGORIES: readonly Category[] = [
  { id: 'courses', label: 'Courses', hint: 'supermarché, pazar, bakkal', kind: 'besoin' },
  { id: 'restaurants', label: 'Restos et cafés', hint: 'déjeuner, thé, livraison', kind: 'envie' },
  { id: 'logement', label: 'Logement', hint: 'loyer, caution, charges', kind: 'besoin', fixed: true },
  {
    id: 'factures',
    label: 'Factures',
    hint: 'électricité, gaz, internet, mobile',
    kind: 'besoin',
    fixed: true,
  },
  { id: 'transport', label: 'Transport', hint: 'métro, dolmuş, taxi, bus', kind: 'besoin' },
  { id: 'loisirs', label: 'Loisirs', hint: 'sorties, musées, voyages', kind: 'envie' },
  { id: 'achats', label: 'Achats', hint: 'vêtements, maison, cadeaux', kind: 'envie' },
  { id: 'sante', label: 'Santé', hint: 'pharmacie, médecin, assurance', kind: 'besoin' },
  FALLBACK,
]

/** Ajoute les catégories personnelles, en gardant « Divers » à la fin. */
export function withCustom(custom: readonly CustomCategory[]): readonly Category[] {
  if (custom.length === 0) return CATEGORIES
  return [...CATEGORIES.slice(0, -1), ...custom.map((item) => ({ ...item, hint: 'catégorie perso' })), FALLBACK]
}

export function getCategory(id: CategoryId, categories: readonly Category[]): Category {
  return categories.find((category) => category.id === id) ?? FALLBACK
}

/** Loyer et factures : payés en une fois, leur montant ne se choisit pas au jour le jour. */
export function isFixed(id: CategoryId): boolean {
  return CATEGORIES.some((category) => category.id === id && category.fixed)
}

/** Vrai si une autre catégorie porte déjà ce nom, à la casse près. */
export function isTaken(label: string, categories: readonly Category[], except?: CategoryId): boolean {
  const same = (other: string) => other.localeCompare(label.trim(), 'fr', { sensitivity: 'base' }) === 0
  return categories.some((category) => category.id !== except && same(category.label))
}
