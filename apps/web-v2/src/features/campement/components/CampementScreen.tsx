/**
 * QUOI     — l'onglet Campement : la porte pour qui n'a pas de Fragment, le fil des récits pour
 *            les Porteurs (spec du Campement, tranche 1).
 * POURQUOI — la base dit qui est Porteur et rend, selon, le fil ou de quoi dessiner la porte :
 *            un seul appel, aucune décision côté appli. Sur ordinateur, le camp d'abord, à la place
 *            de la carte (maquette PC, 14/12). `?conteur=<id>` pose par-dessus les récits de la semaine
 *            d'un conteur, touché au coin du feu ; au téléphone, `?tchat` ouvre le Registre (ou des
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
import type { NonLus } from './EnTete'
import { Porte } from './Porte'
import { TchatDuFeu } from './TchatDuFeu'
import styles from './CampementScreen.module.css'

export function CampementScreen({
  tchat,
  nonLus,
}: {
  tchat: (avec: string | null) => ReactNode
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
        <Text variant="corps">Le coin du feu des Porteurs ouvre bientôt.</Text>
      </section>
    )
  }
  if (!campement.porteur) {
    return <Porte porteurs={campement.porteurs} avatars={campement.avatars} />
  }
  // Ses récits de la semaine, du plus ancien au plus récent : le dernier venu s'ajoute au bout.
  const conteur = campement.recits
    .filter((r) => r.auteur.id === adresse.get('conteur'))
    .sort((a, b) => a.quand.localeCompare(b.quand))
  return (
    <div className={styles.ecran}>
      {surOrdinateur ? (
        <CampSurPC recits={campement.recits} />
      ) : (
        <Fil recits={campement.recits} nonLus={nonLus} />
      )}
      {conteur.length > 0 && <Conteur recits={conteur} />}
      {!surOrdinateur && adresse.has('tchat') && <TchatDuFeu tchat={tchat} />}
    </div>
  )
}
