import { FlaskConical } from 'lucide-react'
import { emptyData } from '../state/reducer'
import { useApp } from '../state/AppState'
import { useUI } from '../state/UIState'

export function DemoBanner() {
  const { data, dispatch } = useApp()
  const { notify } = useUI()
  if (!data.demo) return null

  function clear() {
    dispatch({ type: 'data/replace', data: { ...emptyData, settings: data.settings } })
    notify({ message: 'Exemple effacé', undo: () => dispatch({ type: 'data/replace', data }) })
  }

  return (
    <div className="notice demo">
      <FlaskConical size={20} aria-hidden />
      <p>Tu regardes des données d’exemple, inventées pour essayer l’app.</p>
      <button type="button" className="button" onClick={clear}>
        Effacer et commencer
      </button>
    </div>
  )
}
