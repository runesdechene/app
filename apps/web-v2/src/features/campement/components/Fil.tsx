/**
 * QUOI     — le fil du Campement : les récits de la semaine, un par écran, qu'on fait défiler vers
 *            le bas ; en haut, « Le Campement » et « Partager » sur un voile ; au bout, « Tu as entendu tous les récits de ce soir »,
 *            « Partager une découverte » et « Tous les récits ».
 * POURQUOI — la page « Le camp » viendra au bout du fil (tranche 2) ; d'ici là, la fin du fil
 *            mène aux deux gestes qui restent.
 */
import { useEffect, useRef } from 'react'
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
  const defile = useRef<HTMLDivElement>(null)
  // Un nouveau récit en tête (le sien, au retour de « Partager ») : le fil revient en haut.
  // Sans ça, le navigateur reste accroché à l'écran où on s'était arrêté.
  const premier = recits[0]?.id
  useEffect(() => {
    defile.current?.scrollTo({ top: 0 })
  }, [premier])

  return (
    <section className={styles.fil}>
      <header className={styles.tete}>
        <h1 className={styles.titre}>Le Campement</h1>
        <Link to={PARTAGER} className={styles.partager}>
          <span className={styles.icone} style={{ '--icone': `url("${ajouter}")` }} />
          Partager
        </Link>
      </header>
      <div ref={defile} className={styles.defile}>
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
