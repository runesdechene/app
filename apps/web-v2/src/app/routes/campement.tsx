/**
 * QUOI     — /<onglet>/decouverte : la feuille du « + » (un lieu ou un récit) ; /<onglet>/partager :
 *            créer un récit au Campement ; /<onglet>/recits : tous les récits qui ont quitté le fil.
 * POURQUOI — la zone ne connaît pas la coquille (règle ESLint) : c'est ici que ses pages reçoivent
 *            le cadre de détail. La page d'ajout commence par l'image du camp (`surImage`).
 */
import { Decouverte } from '@/features/campement/components/Decouverte'
import { Partager } from '@/features/campement/components/Partager'
import { TousLesRecits } from '@/features/campement/components/TousLesRecits'
import { useFermerDetail } from '../navigation/useFermerDetail'
import { DetailPane } from '../shell/DetailPane'

export function RouteDecouverte() {
  return <Decouverte onFermer={useFermerDetail()} />
}

export function RoutePartager() {
  return (
    <DetailPane title="Créer un récit" surImage monte>
      <Partager />
    </DetailPane>
  )
}

export function RouteTousLesRecits() {
  return (
    <DetailPane title="Tous les récits">
      <TousLesRecits />
    </DetailPane>
  )
}
