/** Identifiant d'une catégorie fournie avec l'app ou créée par l'utilisateur. */
export type CategoryId = string

export interface CustomCategory {
  id: CategoryId
  label: string
  kind: 'besoin' | 'envie'
  icon: string
}

/** Code à trois lettres : TRY, EUR, USD… */
export type Currency = string

/** Unités de chaque devise pour 1 euro. L'euro vaut 1 et n'y figure pas. */
export type Rates = Readonly<Record<Currency, number>>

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
  /** Taux figés au moment de la saisie, pour les devises utiles à cette dépense. */
  rates: Rates
  category: CategoryId
  note: string
}

export interface Settings {
  /** Devise dans laquelle tous les montants sont affichés. */
  display: Currency
  /** Derniers taux lus en ligne. */
  rates: Rates
  ratesDate: ISODate
  /** Taux saisis à la main, qui passent avant ceux lus en ligne. */
  bankRates: Rates
}

/** Budget mensuel par catégorie, le même chaque mois. */
export interface Budget {
  currency: Currency
  amounts: Record<CategoryId, number>
}

/** Argent reçu : gratification, bourse, aide de la famille… */
export interface Income {
  id: string
  date: ISODate
  amount: number
  currency: Currency
  rates: Rates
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
