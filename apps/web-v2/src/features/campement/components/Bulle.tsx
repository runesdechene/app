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
  place,
  onFermer,
  children,
}: {
  nom: string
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
        <b className={styles.bulleNom}>{nom}</b>
        {children}
      </div>
    </>
  )
}

export function Choix({
  icone,
  onClick,
  children,
}: {
  icone: string
  onClick: () => void
  children: ReactNode
}) {
  return (
    <button type="button" className={styles.choix} onClick={onClick}>
      <i className={styles.icone} style={{ '--icone': `url("${icone}")` }} />
      {children}
    </button>
  )
}
