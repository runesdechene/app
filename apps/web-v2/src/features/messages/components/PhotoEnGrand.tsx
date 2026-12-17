/**
 * QUOI     — la photo d'un message en plein écran, sur un voile d'encre ; un toucher, la croix ou
 *            Échap la referment.
 * POURQUOI — Uriel, 17/12 : une photo dans un message, comme une messagerie. Le <dialog> du
 *            navigateur : par-dessus toute l'app, le reste inerte.
 * ATTENTION — l'ouverture vit dans l'adresse (`?photo=<id>`) : le retour arrière la ferme, et
 *            `onFermer` revient en arrière. Montée, elle s'ouvre ; elle ne se ferme pas d'elle-même.
 */
import { useEffect, useRef } from 'react'
import styles from './PhotoEnGrand.module.css'

export function PhotoEnGrand({ url, onFermer }: { url: string; onFermer: () => void }) {
  const fenetre = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    fenetre.current?.showModal()
  }, [])
  return (
    <dialog
      ref={fenetre}
      className={styles.fenetre}
      aria-label="Photo"
      onCancel={(e) => {
        e.preventDefault()
        onFermer()
      }}
      onClick={onFermer}
      // Le message, dessous, ne doit pas voir ces gestes (appui long, double toucher).
      onPointerDown={(e) => {
        e.stopPropagation()
      }}
      onPointerUp={(e) => {
        e.stopPropagation()
      }}
      onContextMenu={(e) => {
        e.stopPropagation()
      }}
    >
      <img className={styles.image} src={url} alt="" />
      <button type="button" className={styles.fermer} aria-label="Fermer la photo">
        <span className={styles.croix} aria-hidden="true" />
      </button>
    </dialog>
  )
}
