/**
 * QUOI     — les récits de la semaine d'un conteur, lus à la suite comme une story : touché au coin
 *            du feu (son portrait porte l'anneau de braise), du plus ancien au plus récent, un trait
 *            par récit en haut, une croix pour revenir au camp.
 * POURQUOI — un récit dure sept jours au coin du feu ; chaque nouveau s'ajoute à la lecture. C'est
 *            une adresse (`?conteur=<id>`) : le retour du navigateur ramène au camp.
 */
import { useState } from 'react'
import { useSearchParams } from 'react-router'
import croix from '@/assets/ui/croix.svg'
import type { Recit as LeRecit } from '../api/lireCampement'
import { Recit } from './Recit'
import styles from './Conteur.module.css'

export function Conteur({ recits }: { recits: LeRecit[] }) {
  const [, setAdresse] = useSearchParams()
  const [lu, setLu] = useState(0)
  const nom = recits[0]?.auteur.nom ?? ''
  return (
    <section className={styles.conteur} aria-label={`Les récits de ${nom}`}>
      <div className={styles.ecran}>
        <div className={styles.haut}>
          <span className={styles.traits}>
            {recits.map((r, i) => (
              <span key={r.id} className={styles.trait} data-lu={i <= lu || undefined} />
            ))}
          </span>
          <button
            type="button"
            className={styles.fermer}
            aria-label="Revenir au camp"
            style={{ '--icone': `url("${croix}")` }}
            onClick={() => {
              setAdresse({}, { replace: true }) // le retour arrière ne rouvre pas la lecture fermée
            }}
          />
        </div>
        <div
          className={styles.defile}
          onScroll={(e) => {
            const d = e.currentTarget
            setLu(Math.round(d.scrollTop / d.clientHeight))
          }}
        >
          {recits.map((r) => (
            <Recit key={r.id} recit={r} />
          ))}
        </div>
      </div>
    </section>
  )
}
