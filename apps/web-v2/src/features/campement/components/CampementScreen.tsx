/**
 * QUOI     — l'onglet Campement : le camp, ouvert à tous (Uriel, 21/12 : la porte des visiteurs
 *            est retirée). Sans Fragment, le camp n'a pas de récits.
 * POURQUOI — la base dit qui est Porteur et rend ses récits ou non :
 *            un seul appel, aucune décision côté appli. Sur ordinateur, le camp à la place de la carte
 *            (maquette PC, 14/12). Au téléphone, `?recit=<id>` lit un récit en plein écran ; `?tchat` ouvre le Registre (ou des
 *            Murmures) à côté du camp. Le Registre et ses non-lus viennent de la zone Messages : la coquille les passe.
 */
import type { ReactNode } from 'react'
import { useSearchParams } from 'react-router'
import { useSurOrdinateur } from '@/shared/hooks/useSurOrdinateur'
import { Text } from '@/shared/ui/Text'
import { useCampement } from '../hooks/useCampement'
import { CampSurPC } from './CampSurPC'
import { Conteur } from './Conteur'
import { Fil } from './Fil'
import { TchatDuFeu, type NonLus } from './TchatDuFeu'
import styles from './CampementScreen.module.css'

export function CampementScreen({
  tchat,
  nonLus,
}: {
  tchat: (ouvertSur: string, canal: string | null) => ReactNode
  nonLus: NonLus
}) {
  const { campement, erreur } = useCampement()
  const surOrdinateur = useSurOrdinateur()
  const [adresse] = useSearchParams()

  if (erreur) return <p className={styles.erreur}>Le camp ne répond pas. Réessaie plus tard.</p>
  if (!campement) return null
  if ('bientot' in campement) {
    return (
      <section className={styles.bientot}>
        <Text variant="titre-ecran">Le Campement</Text>
        <Text variant="corps">Il ouvre bientôt aux Porteurs.</Text>
      </section>
    )
  }
  const recits = campement.porteur ? campement.recits : []
  const choisi = recits.find((r) => r.id === adresse.get('recit'))
  return (
    <div className={styles.ecran}>
      {surOrdinateur ? (
        <CampSurPC recits={recits} porteur={campement.porteur} />
      ) : (
        <Fil recits={recits} porteur={campement.porteur} />
      )}
      {!surOrdinateur && choisi && <Conteur key={choisi.id} recit={choisi} />}
      {!surOrdinateur && adresse.has('tchat') && <TchatDuFeu tchat={tchat} nonLus={nonLus} />}
    </div>
  )
}
