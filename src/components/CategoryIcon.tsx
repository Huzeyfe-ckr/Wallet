import {
  Coffee,
  Ellipsis,
  HeartPulse,
  House,
  ReceiptText,
  ShoppingBag,
  ShoppingBasket,
  Ticket,
  TramFront,
  type LucideIcon,
} from 'lucide-react'
import type { CategoryId } from '../domain/types'

const ICONS: Record<CategoryId, LucideIcon> = {
  courses: ShoppingBasket,
  restaurants: Coffee,
  logement: House,
  factures: ReceiptText,
  transport: TramFront,
  loisirs: Ticket,
  achats: ShoppingBag,
  sante: HeartPulse,
  divers: Ellipsis,
}

export function CategoryIcon({ id, size = 20 }: { id: CategoryId; size?: number }) {
  const Icon = ICONS[id]
  return <Icon size={size} strokeWidth={1.75} aria-hidden />
}
