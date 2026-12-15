/**
 * QUOI     — le fil du Campement : les récits de la semaine, un par écran, qu'on fait défiler vers
 *            le bas ; en haut, « Le Campement » et « Partager » sur un voile ; au bout, la page
 *            « Le camp » (tranche 2).
 * POURQUOI — on lit d'abord ce que les autres ont découvert, puis on retrouve le camp.
 */
import { useEffect, useRef } from 'react'
import { Link } from 'react-router'
import ajouter from '@/assets/ui/ajouter.svg'
import type { Recit as LeRecit } from '../api/lireCampement'
import { Camp, PARTAGER } from './Camp'
import { Recit } from './Recit'
import styles from './Fil.module.css'

export function Fil({
  recits,
  onLever,
  onVoter,
  onRetirer,
}: {
  recits: LeRecit[]
  onLever: (id: string) => void
  onVoter: (id: string, choix: number) => void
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
            onVoter={(choix) => {
              onVoter(r.id, choix)
            }}
            onRetirer={() => {
              onRetirer(r.id)
            }}
          />
        ))}
        <Camp
          recits={recits}
          onRevoir={(rang) => {
            defile.current?.children[rang]?.scrollIntoView({ behavior: 'smooth' })
          }}
        />
      </div>
    </section>
  )
}
