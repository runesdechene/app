/**
 * QUOI     — le fil du Campement : les récits de la semaine, un par écran, qu'on fait défiler vers
 *            le bas ; en haut, « Le Campement », qui est au coin du feu, et « Partager » sur un
 *            voile ; au bout, la page « Le camp » (tranche 2).
 * POURQUOI — on lit d'abord ce que les autres ont découvert, puis on retrouve le camp.
 */
import { useEffect, useRef } from 'react'
import { useSearchParams } from 'react-router'
import type { Recit as LeRecit } from '../api/lireCampement'
import { Camp } from './Camp'
import { EnTete } from './EnTete'
import { Recit } from './Recit'
import styles from './Fil.module.css'

export function Fil({ recits }: { recits: LeRecit[] }) {
  const defile = useRef<HTMLDivElement>(null)
  // Un nouveau récit en tête (le sien, au retour de « Partager ») : le fil revient en haut.
  // Sans ça, le navigateur reste accroché à l'écran où on s'était arrêté.
  const premier = recits[0]?.id
  useEffect(() => {
    defile.current?.scrollTo({ top: 0 })
  }, [premier])
  // Venu de la Carte (/campement?recit=<id>) : le fil s'ouvre sur ce récit.
  const [adresse] = useSearchParams()
  const vise = recits.findIndex((r) => r.id === adresse.get('recit'))
  useEffect(() => {
    if (vise >= 0) defile.current?.children[vise]?.scrollIntoView()
  }, [vise])

  return (
    <section className={styles.fil}>
      <EnTete className={styles.tete} partager="Partager" />
      <div ref={defile} className={styles.defile}>
        {recits.map((r) => (
          <Recit key={r.id} recit={r} />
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
