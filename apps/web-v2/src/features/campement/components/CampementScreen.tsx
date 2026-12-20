/**
 * QUOI     — l'onglet Campement : la porte pour qui n'a pas de Fragment, le camp pour les
 *            Porteurs (spec du Campement, tranche 1).
 * POURQUOI — la base dit qui est Porteur et rend, selon, le camp ou de quoi dessiner la porte :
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
import { Porte } from './Porte'
import { Scene } from './Scene'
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
  if (!campement.porteur) {
    // Au téléphone, le visiteur voit le camp de devant ; sur ordinateur, la porte reste seule.
    return surOrdinateur ? (
      <Porte porteurs={campement.porteurs} avatars={campement.avatars} />
    ) : (
      <Scene recits={[]} visiteur={campement} />
    )
  }
  const choisi = campement.recits.find((r) => r.id === adresse.get('recit'))
  return (
    <div className={styles.ecran}>
      {surOrdinateur ? <CampSurPC recits={campement.recits} /> : <Fil recits={campement.recits} />}
      {!surOrdinateur && choisi && <Conteur key={choisi.id} recit={choisi} />}
      {!surOrdinateur && adresse.has('tchat') && <TchatDuFeu tchat={tchat} nonLus={nonLus} />}
    </div>
  )
}
