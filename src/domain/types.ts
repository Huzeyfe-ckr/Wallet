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

/** Date locale au format AAAA-MM-JJ. */
export type ISODate = string

export interface Expense {
  id: string
  date: ISODate
  /** Montant en centimes (kuruş), pour éviter les erreurs d'arrondi. */
  amount: number
  category: CategoryId
  note: string
}
