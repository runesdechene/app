/**
 * QUOI     — une page d'Écho : sa barre de titre, puis (PageEcho) une colonne de contenu.
 * POURQUOI — l'écran des réponses a deux volets sous la barre : il prend la barre seule.
 */
import type { ReactNode } from 'react'
import styles from './CoquilleEcho.module.css'

export function BarreEcho({ titre }: { titre: string }) {
  return (
    <header className={styles.barre}>
      <h1 className={styles.titre}>{titre}</h1>
    </header>
  )
}

export function PageEcho({ titre, children }: { titre: string; children: ReactNode }) {
  return (
    <>
      <BarreEcho titre={titre} />
      <div className={styles.colonne}>{children}</div>
    </>
  )
}
