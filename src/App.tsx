import { useState } from 'react'
import { Dialog } from './components/Dialog'
import { ExpenseForm } from './components/ExpenseForm'
import { Shell } from './components/Shell'
import { ExpensesPage } from './pages/ExpensesPage'
import { SettingsPage } from './pages/SettingsPage'
import { AppProvider, useApp } from './state/AppState'
import { useRoute } from './state/useRoute'

export function App() {
  return (
    <AppProvider>
      <Main />
    </AppProvider>
  )
}

function Main() {
  const { data, dispatch } = useApp()
  const route = useRoute()
  const [adding, setAdding] = useState(false)

  return (
    <Shell route={route} onAdd={() => setAdding(true)}>
      {route === 'reglages' ? <SettingsPage /> : <ExpensesPage />}
      {adding && (
        <Dialog title="Nouvelle dépense" onClose={() => setAdding(false)}>
          <ExpenseForm
            rate={data.settings.rate}
            onCancel={() => setAdding(false)}
            onSubmit={(draft) => {
              dispatch({ type: 'expense/add', expense: { ...draft, id: crypto.randomUUID() } })
              setAdding(false)
            }}
          />
        </Dialog>
      )}
    </Shell>
  )
}
