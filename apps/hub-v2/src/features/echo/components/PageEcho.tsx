/**
 * QUOI     — une page d'Écho : sa barre de titre, puis une colonne de contenu.
 */
import type { ReactNode } from 'react'
import styles from './CoquilleEcho.module.css'

export function PageEcho({ titre, children }: { titre: string; children: ReactNode }) {
  return (
    <>
      <header className={styles.barre}>
        <h1 className={styles.titre}>{titre}</h1>
      </header>
      <div className={styles.colonne}>{children}</div>
    </>
  )
}
