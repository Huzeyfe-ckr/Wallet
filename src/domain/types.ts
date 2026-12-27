export type CategoryId =
  | 'logement'
  | 'courses'
  | 'restaurants'
  | 'factures'
  | 'transport'
  | 'loisirs'
  | 'achats'
  | 'sante'
  | 'divers'

export type Currency = 'TRY' | 'EUR'

/** Date locale au format AAAA-MM-JJ. */
export type ISODate = string

/** Mois au format AAAA-MM. */
export type MonthKey = string

export interface Expense {
  id: string
  date: ISODate
  /** Montant en centimes (kuruş), pour éviter les erreurs d'arrondi. */
  amount: number
  currency: Currency
  /** Livres turques pour 1 euro, figé au moment de la saisie. */
  rate: number
  category: CategoryId
  note: string
}

export interface Settings {
  /** Devise dans laquelle tous les montants sont affichés. */
  display: Currency
  /** Livres turques pour 1 euro. */
  rate: number
  rateDate: ISODate
}

/** Budget mensuel par catégorie, le même chaque mois. */
export interface Budget {
  currency: Currency
  amounts: Partial<Record<CategoryId, number>>
}

/** Argent reçu : gratification, bourse, aide de la famille… */
export interface Income {
  id: string
  date: ISODate
  amount: number
  currency: Currency
  rate: number
  label: string
}

/** Dates du séjour, comprises. */
export interface Stay {
  start: ISODate
  end: ISODate
}

/** Dépense fixe, ajoutée une fois par mois à son échéance. */
export interface Recurring {
  id: string
  note: string
  amount: number
  currency: Currency
  category: CategoryId
  /** Première échéance ; son jour sert pour tous les mois. */
  start: ISODate
  /** Dernier mois déjà ajouté aux dépenses. */
  lastMonth: MonthKey | null
}
