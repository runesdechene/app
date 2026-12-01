/**
 * QUOI     — la marge des écrans du Hub accueillis dans Écho (l'éditeur, les lettres, les listes…).
 * POURQUOI — ces écrans comptent sur le cadre du Hub pour leurs marges ; Écho a le sien, donc il les leur donne.
 *            Seul le routeur les compose avec Écho : une zone n'en importe pas une autre.
 */
import type { ReactNode } from 'react'
import { Outlet } from 'react-router'
import styles from './CoquilleEcho.module.css'

export function Hebergee({ children }: { children: ReactNode }) {
  return <div className={styles.hebergee}>{children}</div>
}

/** Une route-mère : tous ses écrans enfants sont accueillis avec la marge. */
export function HebergeeRoute() {
  return (
    <Hebergee>
      <Outlet />
    </Hebergee>
  )
}
