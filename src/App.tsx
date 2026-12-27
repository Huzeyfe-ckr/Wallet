import { useEffect, type ComponentType } from 'react'
import { Shell } from './components/Shell'
import { AnalysisPage } from './pages/AnalysisPage'
import { BudgetPage } from './pages/BudgetPage'
import { ConverterPage } from './pages/ConverterPage'
import { DashboardPage } from './pages/DashboardPage'
import { ExpensesPage } from './pages/ExpensesPage'
import { SettingsPage } from './pages/SettingsPage'
import { AppProvider } from './state/AppState'
import { UIProvider } from './state/UIState'
import { useRoute } from './state/useRoute'

const PAGES: Record<string, ComponentType> = {
  analyses: AnalysisPage,
  budget: BudgetPage,
  convertir: ConverterPage,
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
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [route])
  const Page = PAGES[route] ?? DashboardPage
  return (
    <Shell route={route}>
      <Page />
    </Shell>
  )
}
