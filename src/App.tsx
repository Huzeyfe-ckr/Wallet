import type { ComponentType } from 'react'
import { Shell } from './components/Shell'
import { BudgetPage } from './pages/BudgetPage'
import { DashboardPage } from './pages/DashboardPage'
import { ExpensesPage } from './pages/ExpensesPage'
import { SettingsPage } from './pages/SettingsPage'
import { AppProvider } from './state/AppState'
import { UIProvider } from './state/UIState'
import { useRoute } from './state/useRoute'

const PAGES: Record<string, ComponentType> = {
  budget: BudgetPage,
  depenses: ExpensesPage,
  reglages: SettingsPage,
}

export function App() {
  return (
    <AppProvider>
      <UIProvider>
        <Main />
      </UIProvider>
    </AppProvider>
  )
}

function Main() {
  const route = useRoute()
  const Page = PAGES[route] ?? DashboardPage
  return (
    <Shell route={route}>
      <Page />
    </Shell>
  )
}
