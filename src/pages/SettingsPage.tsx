import { RateForm } from '../components/RateForm'

export function SettingsPage() {
  return (
    <>
      <header className="page-header">
        <h1>Réglages</h1>
      </header>
      <div className="stack-lg narrow">
        <RateForm />
      </div>
    </>
  )
}
