import { TriangleAlert } from 'lucide-react'
import { useApp } from '../state/AppState'
import { RESCUE_KEY } from '../storage/local'

export function StorageNotice() {
  const { unreadable, saveFailed } = useApp()
  if (!unreadable && !saveFailed) return null
  return (
    <div className="notice" role="alert">
      <TriangleAlert size={20} aria-hidden />
      <p>
        {saveFailed
          ? 'Le navigateur refuse d’enregistrer. Libère de l’espace ou quitte la navigation privée, sinon tes dernières saisies seront perdues.'
          : `Tes anciennes données n’ont pas pu être lues. Une copie est gardée dans ce navigateur, sous la clé « ${RESCUE_KEY} ».`}
      </p>
    </div>
  )
}
