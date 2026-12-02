/**
 * QUOI     — la pastille d'Écho : une étiquette arrondie, avec un point si elle annonce un état.
 * POURQUOI — une seule pastille pour tout Écho (genre d'une réponse, « Allumée », « Abonné »…), au lieu d'un style par écran.
 *            Les tons : neutre (par défaut), ok, attention, erreur, encre (la plus forte : « Première réponse »).
 */
import type { ReactNode } from 'react'
import styles from './Pastille.module.css'

export type TonDePastille = 'neutre' | 'ok' | 'attention' | 'erreur' | 'encre'

export function Pastille({ ton = 'neutre', point = false, children }: { ton?: TonDePastille; point?: boolean; children: ReactNode }) {
  return (
    <span className={styles.pastille} data-ton={ton}>
      {point && <span className={styles.point} aria-hidden="true" />}
      {children}
    </span>
  )
}
