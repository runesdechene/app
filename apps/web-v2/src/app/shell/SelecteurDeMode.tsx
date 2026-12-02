/**
 * QUOI     — le sélecteur de mode, en haut de la barre latérale (PC seulement) : Carte et Campement,
 *            deux segments empilés (Uriel, 02/12).
 * POURQUOI — sur PC la carte est toujours là : pas d'écran d'accueil à choisir. Le Campement n'est
 *            pas encore ouvert : son segment est grisé, sans clic, et porte la gélule « Bientôt ».
 *            Chaque segment a la hauteur de son contenu : le Campement, avec sa gélule, est le plus haut.
 */
import campementIcone from '@/assets/ui/onglet-campement.svg'
import carteIcone from '@/assets/ui/onglet-carte.svg'
import { GeluleBientot } from '@/shared/ui/GeluleBientot'
import styles from './SelecteurDeMode.module.css'

export function SelecteurDeMode() {
  return (
    <div className={styles.selecteur} role="group" aria-label="Mode">
      <button type="button" className={styles.mode} aria-pressed="true">
        <span className={styles.icone} style={{ '--icone': `url("${carteIcone}")` }} />
        Carte
      </button>
      <button type="button" className={styles.mode} disabled>
        <span className={styles.icone} style={{ '--icone': `url("${campementIcone}")` }} />
        Campement
        <GeluleBientot petite />
      </button>
    </div>
  )
}
