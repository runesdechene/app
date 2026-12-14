/**
 * QUOI     — l'onglet Campement : la porte pour qui n'a pas de Fragment, le fil des récits pour
 *            les Porteurs (spec du Campement, tranche 1).
 * POURQUOI — la base dit qui est Porteur et rend, selon, le fil ou de quoi dessiner la porte :
 *            un seul appel, aucune décision côté appli.
 */
import { useCampement, useGestesDuRecit } from '../hooks/useCampement'
import { Fil } from './Fil'
import { Porte } from './Porte'
import styles from './CampementScreen.module.css'

export function CampementScreen() {
  const { campement, erreur } = useCampement()
  const { lever, retirer } = useGestesDuRecit()

  if (erreur) return <p className={styles.erreur}>Le camp ne répond pas. Réessaie plus tard.</p>
  if (!campement) return null
  if (!campement.porteur) {
    return <Porte porteurs={campement.porteurs} avatars={campement.avatars} />
  }
  return <Fil recits={campement.recits} onLever={lever} onRetirer={retirer} />
}
