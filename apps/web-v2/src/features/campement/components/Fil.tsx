/**
 * QUOI     — le fil du Campement : les récits de la semaine, un par écran, qu'on fait défiler vers
 *            le bas ; en haut, « Le Campement », qui est au coin du feu, et « Partager » sur un
 *            voile ; au bout, la page « Le camp » (tranche 2). La bulle à droite de l'en-tête, ou
 *            glisser vers la gauche (hors d'un récit qu'on lit), ouvre le Registre à côté du camp (`?tchat`).
 * POURQUOI — on lit d'abord ce que les autres ont découvert, puis on retrouve le camp, qui se lit
 *            comme une page : le fil y cesse de s'arrêter à chaque écran (`defileLibre`).
 */
import { useEffect, useRef } from 'react'
import { useSearchParams } from 'react-router'
import { useBalayer } from '../hooks/useBalayer'
import type { Recit as LeRecit } from '../api/lireCampement'
import { defileLibre } from '../lib/defile'
import { Camp } from './Camp'
import { EnTete, type NonLus } from './EnTete'
import { Recit } from './Recit'
import styles from './Fil.module.css'

export function Fil({ recits, nonLus }: { recits: LeRecit[]; nonLus: NonLus }) {
  const defile = useRef<HTMLDivElement>(null)
  // Un nouveau récit en tête (le sien, au retour de « Partager ») : le fil revient en haut.
  // Sans ça, le navigateur reste accroché à l'écran où on s'était arrêté.
  const premier = recits[0]?.id
  useEffect(() => {
    defile.current?.scrollTo({ top: 0 })
  }, [premier])
  // Venu de la Carte (/campement?recit=<id>) : le fil s'ouvre sur ce récit.
  const [adresse, setAdresse] = useSearchParams()
  const balayer = useBalayer({
    gauche: () => {
      setAdresse({ tchat: 'feu' })
    },
  })
  const vise = recits.findIndex((r) => r.id === adresse.get('recit'))
  useEffect(() => {
    if (vise >= 0) defile.current?.children[vise]?.scrollIntoView()
  }, [vise])

  return (
    <section className={styles.fil} {...balayer}>
      <EnTete
        className={styles.tete}
        partager="Découverte"
        tchat={{
          nonLus,
          ouvrir: () => {
            setAdresse({ tchat: 'feu' })
          },
        }}
      />
      <div
        ref={defile}
        className={styles.defile}
        onScroll={(e) => {
          const d = e.currentTarget
          const camp = d.lastElementChild
          if (!(camp instanceof HTMLElement)) return
          const libre = defileLibre(
            d.scrollTop,
            camp.offsetTop,
            d.clientHeight,
            'libre' in d.dataset,
          )
          d.toggleAttribute('data-libre', libre)
        }}
      >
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
