/**
 * QUOI     — les récits de la semaine d'un conteur, lus à la suite comme une story : touché au coin
 *            du feu (son portrait porte l'anneau de braise), du plus ancien au plus récent, une
 *            flèche en haut à gauche pour revenir au camp.
 * POURQUOI — un récit dure sept jours au coin du feu ; chaque nouveau s'ajoute à la lecture. C'est
 *            une adresse (`?conteur=<id>`) : le retour du navigateur ramène au camp. Comme une story
 *            (Uriel, 16/12) : un récit à la fois, on avance de côté (toucher, glisser, minuteur),
 *            jamais de haut en bas ; après le dernier, on revient au camp. C'est sa propre vue, posée
 *            dans la racine des feuilles : par-dessus toute l'appli, barre comprise.
 */
import { useContext, useState } from 'react'
import { createPortal } from 'react-dom'
import { useSearchParams } from 'react-router'
import fleche from '@/assets/ui/fleche-retour.svg'
import { RacineDesFeuilles } from '@/shared/ui/racineDesFeuilles'
import type { Recit as LeRecit } from '../api/lireCampement'
import { Recit } from './Recit'
import styles from './Conteur.module.css'

export function Conteur({ recits }: { recits: LeRecit[] }) {
  const [, setAdresse] = useSearchParams()
  const [lu, setLu] = useState(0)
  const racine = useContext(RacineDesFeuilles)
  const fermer = () => {
    setAdresse({}, { replace: true }) // le retour arrière ne rouvre pas la lecture fermée
  }
  const nom = recits[0]?.auteur.nom ?? ''
  const r = recits[lu]
  // Le texte se lit sur le parchemin : la flèche passe à l'encre.
  const surParchemin = r !== undefined && !r.seul && r.photos.length === 0 && !r.video && !r.voix
  const vue = (
    <section className={styles.conteur} aria-label={`Les récits de ${nom}`}>
      <div className={styles.ecran}>
        <button
          type="button"
          className={styles.fermer}
          aria-label="Revenir au camp"
          data-encre={surParchemin || undefined}
          style={{ '--icone': `url("${fleche}")` }}
          onClick={fermer}
        />
        {recits[lu] && (
          <Recit
            key={recits[lu].id}
            recit={recits[lu]}
            minuteur
            onSuivant={() => {
              if (lu < recits.length - 1) setLu(lu + 1)
              else fermer()
            }}
            onPrecedent={() => {
              if (lu > 0) setLu(lu - 1)
            }}
          />
        )}
      </div>
    </section>
  )
  return racine ? createPortal(vue, racine) : vue
}
