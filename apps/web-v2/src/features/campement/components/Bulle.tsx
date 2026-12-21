/**
 * QUOI     — la petite bulle d'une personne, posée au-dessus de ce qu'on a touché (une tête
 *            d'« Autour du feu », une gélule de « L'activité ») : son nom, puis des choix.
 * POURQUOI — une seule bulle pour tout le camp : même fond, même pointe, mêmes boutons.
 * ATTENTION — elle se pose en `position: fixed` : les rangées défilent en travers et couperaient
 *            tout ce qui en dépasse.
 */
import type { ReactNode } from 'react'
import type { Place } from '../lib/bulle'
import styles from './Bulle.module.css'

export function Bulle({
  nom,
  sousTitre = null,
  niveau = null,
  place,
  onFermer,
  children,
}: {
  nom: string
  sousTitre?: string | null // son titre, sous le nom
  niveau?: number | null // à droite du nom
  place: Place
  onFermer: () => void
  children: ReactNode
}) {
  return (
    <>
      <div className={styles.voile} onClick={onFermer} />
      <div
        className={styles.bulle}
        role="dialog"
        aria-label={nom}
        style={{
          '--x': `${String(place.gauche)}px`,
          '--y': `${String(place.haut)}px`,
          '--pointe': `${String(place.pointe)}px`,
        }}
      >
        <b className={styles.bulleNom}>
          {nom}
          {niveau !== null && <small className={styles.bulleNiveau}>Niv {niveau}</small>}
        </b>
        {sousTitre && <small className={styles.bulleTitre}>{sousTitre}</small>}
        {children}
      </div>
    </>
  )
}

export function Choix({
  icone,
  fin,
  onClick,
  children,
}: {
  icone: string
  fin?: string // une seconde icône, au bout à droite (le mot qui dure 24 h)
  onClick: () => void
  children: ReactNode
}) {
  return (
    <button type="button" className={styles.choix} onClick={onClick}>
      <i className={styles.icone} style={{ '--icone': `url("${icone}")` }} />
      {children}
      {fin && <i className={styles.fin} style={{ '--icone': `url("${fin}")` }} />}
    </button>
  )
}
