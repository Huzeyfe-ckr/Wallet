import {
  ArrowLeftRight,
  ChartNoAxesGantt,
  ChartNoAxesCombined,
  House,
  List,
  Plus,
  Settings,
  type LucideIcon,
} from 'lucide-react'
import type { ReactNode } from 'react'
import { useApp } from '../state/AppState'
import { useUI } from '../state/UIState'
import { CurrencySwitch } from './CurrencySwitch'
import { DemoBanner } from './DemoBanner'
import { StorageNotice } from './StorageNotice'

interface NavItem {
  route: string
  label: string
  icon: LucideIcon
}

const NAV: NavItem[] = [
  { route: '', label: 'Accueil', icon: House },
  { route: 'budget', label: 'Budget', icon: ChartNoAxesGantt },
  { route: 'depenses', label: 'Dépenses', icon: List },
  { route: 'analyses', label: 'Analyses', icon: ChartNoAxesCombined },
]

interface Props {
  route: string
  children: ReactNode
}

export function Shell({ route, children }: Props) {
  const { data, dispatch } = useApp()
  const { openExpense } = useUI()

  return (
    <>
      <header className="topbar">
        <div className="topbar-inner">
          <a className="logo" href="#/">
            Wallet
          </a>
          <nav className="nav" aria-label="Pages">
            {NAV.map(({ route: target, label, icon: Icon }) => (
              <a key={target} href={`#/${target}`} aria-current={route === target ? 'page' : undefined}>
                <Icon size={20} strokeWidth={1.75} aria-hidden />
                <span>{label}</span>
              </a>
            ))}
            <a className="nav-wide" href="#/convertir" aria-current={route === 'convertir' ? 'page' : undefined}>
              <ArrowLeftRight size={20} strokeWidth={1.75} aria-hidden />
              <span>Convertir</span>
            </a>
            <button type="button" className="nav-add" onClick={() => openExpense()} aria-label="Ajouter une dépense">
              <Plus size={24} aria-hidden />
            </button>
          </nav>
          <div className="topbar-tools">
            <CurrencySwitch
              label="Devise d’affichage"
              value={data.settings.display}
              onChange={(display) => dispatch({ type: 'settings/update', settings: { display } })}
            />
            <a
              className="icon-button nav-compact"
              href="#/convertir"
              aria-label="Convertir une somme"
              aria-current={route === 'convertir' ? 'page' : undefined}
            >
              <ArrowLeftRight size={20} strokeWidth={1.75} aria-hidden />
            </a>
            <a
              className="icon-button"
              href="#/reglages"
              aria-label="Réglages"
              aria-current={route === 'reglages' ? 'page' : undefined}
            >
              <Settings size={20} strokeWidth={1.75} aria-hidden />
            </a>
            <button type="button" className="button add-wide" onClick={() => openExpense()}>
              <Plus size={18} aria-hidden /> Ajouter
            </button>
          </div>
        </div>
      </header>
      <main className="page">
        <StorageNotice />
        <DemoBanner />
        {children}
      </main>
    </>
  )
}
