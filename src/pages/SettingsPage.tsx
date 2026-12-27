import { DataSection } from '../components/DataSection'
import { RatesSection } from '../components/RatesSection'

export function SettingsPage() {
  return (
    <>
      <header className="page-header">
        <h1>Réglages</h1>
      </header>
      <div className="stack-lg narrow">
        <RatesSection />
        <DataSection />
      </div>
    </>
  )
}
