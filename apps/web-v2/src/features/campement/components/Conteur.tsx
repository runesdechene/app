/**
 * QUOI     — un récit lu au téléphone comme une story : en plein écran, une flèche en haut à gauche
 *            pour revenir au camp.
 * POURQUOI — c'est une adresse (`?recit=<id>`) : le retour du navigateur ramène au camp. On avance de
 *            côté (toucher, glisser, minuteur), jamais de haut en bas ; à la fin, on revient au camp
 *            (Uriel, 16/12). C'est sa propre vue, posée dans la racine des feuilles : par-dessus toute
 *            l'appli, barre comprise.
 */
import { useContext, useEffect } from 'react'
import { createPortal } from 'react-dom'
import { useSearchParams } from 'react-router'
import fleche from '@/assets/ui/fleche-retour.svg'
import { RacineDesFeuilles } from '@/shared/ui/racineDesFeuilles'
import type { Recit as LeRecit } from '../api/lireCampement'
import { marquerRecitVu } from '../lib/recitsVus'
import { signataire } from '../lib/signataire'
import { Recit } from './Recit'
import styles from './Conteur.module.css'

export function Conteur({ recit: r }: { recit: LeRecit }) {
  // Ouvert, il est vu : sa tête, autour du feu, perd son anneau doré.
  useEffect(() => {
    marquerRecitVu(r.id)
  }, [r.id])
  const [, setAdresse] = useSearchParams()
  const racine = useContext(RacineDesFeuilles)
  const fermer = () => {
    setAdresse({}, { replace: true }) // le retour arrière ne rouvre pas la lecture fermée
  }
  // Le texte se lit sur le parchemin : la flèche passe à l'encre.
  const surParchemin = !r.seul && r.photos.length === 0 && !r.video && !r.voix
  const vue = (
    <section className={styles.conteur} aria-label={`Le récit de ${signataire(r).nom}`}>
      <div className={styles.ecran}>
        <button
          type="button"
          className={styles.fermer}
          aria-label="Revenir au camp"
          data-encre={surParchemin || undefined}
          style={{ '--icone': `url("${fleche}")` }}
          onClick={fermer}
        />
        {/* Ses feuilles (commentaires, « Retirer ») se posent dans la vue, sinon dessous. */}
        <RacineDesFeuilles.Provider value={null}>
          <Recit recit={r} minuteur onSuivant={fermer} />
        </RacineDesFeuilles.Provider>
      </div>
    </section>
  )
  return racine ? createPortal(vue, racine) : vue
}
