import {
  BookOpen,
  Car,
  Coffee,
  Dumbbell,
  Ellipsis,
  Gamepad2,
  Gift,
  GraduationCap,
  HeartPulse,
  House,
  PawPrint,
  Plane,
  ReceiptText,
  ShoppingBag,
  ShoppingBasket,
  Tag,
  Ticket,
  TramFront,
  type LucideIcon,
} from 'lucide-react'
import type { Category } from '../domain/categories'

const ICONS: Record<string, LucideIcon> = {
  courses: ShoppingBasket,
  restaurants: Coffee,
  logement: House,
  factures: ReceiptText,
  transport: TramFront,
  loisirs: Ticket,
  achats: ShoppingBag,
  sante: HeartPulse,
  divers: Ellipsis,
  etiquette: Tag,
  avion: Plane,
  cadeau: Gift,
  etudes: GraduationCap,
  livre: BookOpen,
  sport: Dumbbell,
  jeu: Gamepad2,
  voiture: Car,
  animal: PawPrint,
}

/** Icônes proposées pour une catégorie personnelle. */
export const CUSTOM_ICONS: readonly { id: string; label: string }[] = [
  { id: 'etiquette', label: 'Étiquette' },
  { id: 'avion', label: 'Avion' },
  { id: 'cadeau', label: 'Cadeau' },
  { id: 'etudes', label: 'Études' },
  { id: 'livre', label: 'Livre' },
  { id: 'sport', label: 'Sport' },
  { id: 'jeu', label: 'Jeu' },
  { id: 'voiture', label: 'Voiture' },
  { id: 'animal', label: 'Animal' },
]

export function CategoryIcon({ category, size = 20 }: { category: Pick<Category, 'id' | 'icon'>; size?: number }) {
  const Icon = ICONS[category.icon ?? category.id] ?? Tag
  return <Icon size={size} strokeWidth={1.75} aria-hidden />
}
