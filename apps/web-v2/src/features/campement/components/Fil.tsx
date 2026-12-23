/**
 * QUOI     — le Campement au téléphone : la scène du camp (`Scene`), sous l'en-tête de la coquille.
 *            Un récit ne s'ouvre en plein écran que touché (`?recit`).
 * POURQUOI — Uriel (16/12) : on arrive au camp, pas sur un récit ; on lit celui qu'on choisit.
 */
import type { Recit as LeRecit } from '../api/lireCampement'
import styles from './Fil.module.css'
import { Scene } from './Scene'

export function Fil({ recits, porteur }: { recits: LeRecit[]; porteur: boolean }) {
  return (
    <section className={styles.fil}>
      <div className={styles.defile}>
        <Scene recits={recits} porteur={porteur} />
      </div>
    </section>
  )
}
