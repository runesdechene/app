/**
 * QUOI     — la neige qui tombe sur le décor du camp, au thème « hiver » (Uriel, 21/12).
 * POURQUOI — deux nappes de flocons peintes une fois et qui glissent d'un bloc : le téléphone ne
 *            déplace que deux calques. Quarante flocons animés un à un faisaient ramer la scène (21/12).
 */
import styles from './Neige.module.css'

export function Neige() {
  return <div className={styles.neige} aria-hidden="true" />
}
