/**
 * QUOI     — le fil du Campement : les récits de la semaine, un par écran, qu'on fait défiler vers
 *            le bas ; « Partager » en haut ; au bout, « Tu as entendu tous les récits de ce soir »,
 *            « Partager une découverte » et « Tous les récits ».
 * POURQUOI — la page « Le camp » viendra au bout du fil (tranche 2) ; d'ici là, la fin du fil
 *            mène aux deux gestes qui restent.
 */
import { Link } from 'react-router'
import ajouter from '@/assets/ui/ajouter.svg'
import type { Recit as LeRecit } from '../api/lireCampement'
import { Recit } from './Recit'
import styles from './Fil.module.css'

export const PARTAGER = '/campement/partager'
export const TOUS_LES_RECITS = '/campement/recits'

export function Fil({
  recits,
  onLever,
  onRetirer,
}: {
  recits: LeRecit[]
  onLever: (id: string) => void
  onRetirer: (id: string) => void
}) {
  return (
    <section className={styles.fil}>
      <Link to={PARTAGER} className={styles.partager}>
        <span className={styles.icone} style={{ '--icone': `url("${ajouter}")` }} />
        Partager
      </Link>
      <div className={styles.defile}>
        {recits.map((r) => (
          <Recit
            key={r.id}
            recit={r}
            onLever={() => {
              onLever(r.id)
            }}
            onRetirer={() => {
              onRetirer(r.id)
            }}
          />
        ))}
        <div className={styles.fin}>
          <p className={styles.phrase}>
            {recits.length > 0
              ? 'Tu as entendu tous les récits de ce soir.'
              : 'Personne n’a encore raconté cette semaine.'}
          </p>
          <Link to={PARTAGER} className={styles.decouverte}>
            Partager une découverte
          </Link>
          <Link to={TOUS_LES_RECITS} className={styles.tous}>
            Tous les récits
          </Link>
        </div>
      </div>
    </section>
  )
}
