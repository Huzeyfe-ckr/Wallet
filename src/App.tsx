import { Shell } from './components/Shell'
import { ExpensesPage } from './pages/ExpensesPage'
import { SettingsPage } from './pages/SettingsPage'
import { AppProvider } from './state/AppState'
import { UIProvider } from './state/UIState'
import { useRoute } from './state/useRoute'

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
  return <Shell route={route}>{route === 'reglages' ? <SettingsPage /> : <ExpensesPage />}</Shell>
}
