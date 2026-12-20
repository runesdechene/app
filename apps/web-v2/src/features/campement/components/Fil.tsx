/**
 * QUOI     — le Campement au téléphone : la page « Le camp », sous l'en-tête de la coquille (sa goutte
 *            ouvre le Registre). Un récit ne s'ouvre en plein écran que touché (`?recit`). Glisser vers
 *            la gauche ouvre le Registre (`?tchat`).
 * POURQUOI — Uriel (16/12) : on arrive au camp, pas sur un récit ; on lit celui qu'on choisit.
 */
import { useSearchParams } from 'react-router'
import { useBalayer } from '../hooks/useBalayer'
import type { Recit as LeRecit } from '../api/lireCampement'
import { Camp } from './Camp'
import styles from './Fil.module.css'
import { REGISTRE } from './TchatDuFeu'

export function Fil({ recits }: { recits: LeRecit[] }) {
  const [, setAdresse] = useSearchParams()
  const balayer = useBalayer({
    gauche: () => {
      setAdresse({ tchat: REGISTRE })
    },
  })

  return (
    <section className={styles.fil} {...balayer}>
      <div className={styles.defile}>
        <Camp
          recits={recits}
          onRevoir={(rang) => {
            const r = recits[rang]
            if (r) setAdresse({ recit: r.id })
          }}
        />
      </div>
    </section>
  )
}
