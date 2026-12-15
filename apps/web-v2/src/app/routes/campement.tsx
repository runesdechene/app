/**
 * QUOI     — /<onglet>/partager : partager une découverte au Campement ; /<onglet>/recits : tous
 *            les récits qui ont quitté le fil.
 * POURQUOI — la zone ne connaît pas la coquille (règle ESLint) : c'est ici que ses pages reçoivent
 *            le cadre de détail. La page d'ajout commence par l'image du camp (`surImage`).
 */
import { Partager } from '@/features/campement/components/Partager'
import { TousLesRecits } from '@/features/campement/components/TousLesRecits'
import { DetailPane } from '../shell/DetailPane'

export function RoutePartager() {
  return (
    <DetailPane title="Partager une découverte" surImage monte>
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
