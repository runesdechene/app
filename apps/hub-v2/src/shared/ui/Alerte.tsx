/**
 * QUOI     — une alerte : une carte teintée avec son icône, selon ce qu'elle annonce (réussi, erreur, attention, info).
 * POURQUOI — un message en petit texte gris ne se voit pas : une erreur doit se reconnaître d'un coup d'œil,
 *            sans lire. Les teintes viennent de jetons « --alerte-* » que le cadre (Écho) définit.
 */
import type { ReactNode } from 'react'
import styles from './Alerte.module.css'

export type TonDAlerte = 'succes' | 'erreur' | 'attention' | 'info'

// Un trait de 1,5 px, comme les autres icônes d'Écho ; chaque ton a son dessin pour ne pas dépendre de la couleur seule.
const DESSINS: Record<TonDAlerte, string> = {
  succes: 'M3.5 8.5l3 3 6-6.5',
  erreur: 'M8 4.5v4.5M8 11.5v.01',
  attention: 'M8 4.5v4M8 11.5v.01',
  info: 'M8 7.5v4M8 4.75v.01',
}

export function Alerte({ ton, titre, children }: { ton: TonDAlerte; titre?: string; children?: ReactNode }) {
  return (
    <div className={styles.alerte} data-ton={ton} role={ton === 'erreur' ? 'alert' : 'status'}>
      <span className={styles.icone} aria-hidden="true">
        <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
          <path d={DESSINS[ton]} />
        </svg>
      </span>
      <div className={styles.texte}>
        {titre && <strong className={styles.titre}>{titre}</strong>}
        {children && <span className={styles.detail}>{children}</span>}
      </div>
    </div>
  )
}
