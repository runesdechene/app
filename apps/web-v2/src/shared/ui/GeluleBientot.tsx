/**
 * QUOI     — la gélule « Bientôt » (sablier + mot), sur fond d'encre translucide : elle se pose sur
 *            une photo (porte de l'entrée, page du Campement) ; l'appelant la place.
 * POURQUOI — Uriel, 02/12 : ce qui n'est pas encore ouvert se dit toujours de la même façon.
 */
import sablier from '@/assets/ui/sablier.svg'
import styles from './GeluleBientot.module.css'

// `petite` : dans un segment étroit (le sélecteur de mode), plutôt que sur le coin d'une porte.
export function GeluleBientot({ petite = false }: { petite?: boolean }) {
  return (
    <span className={styles.bientot} data-petite={petite || undefined}>
      <img src={sablier} alt="" />
      Bientôt
    </span>
  )
}
