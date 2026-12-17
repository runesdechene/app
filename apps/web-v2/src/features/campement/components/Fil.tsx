/**
 * QUOI     — le Campement au téléphone : la page « Le camp », avec en haut « Le Campement », qui
 *            est au coin du feu, et « Partager » sur un voile. Un récit ne s'ouvre en plein écran
 *            que touché : au coin du feu (`?conteur`) ou dans les récits de la semaine (`?recit`).
 *            La bulle à droite de l'en-tête, ou glisser vers la gauche, ouvre le Registre (`?tchat`).
 * POURQUOI — Uriel (16/12) : on arrive au camp, pas sur un récit ; on lit celui qu'on choisit.
 */
import { useSearchParams } from 'react-router'
import { useBalayer } from '../hooks/useBalayer'
import type { Recit as LeRecit } from '../api/lireCampement'
import { Camp } from './Camp'
import { EnTete, type NonLus } from './EnTete'
import styles from './Fil.module.css'
import { REGISTRE } from './TchatDuFeu'

export function Fil({ recits, nonLus }: { recits: LeRecit[]; nonLus: NonLus }) {
  const [, setAdresse] = useSearchParams()
  const ouvrirTchat = () => {
    setAdresse({ tchat: REGISTRE })
  }
  const balayer = useBalayer({ gauche: ouvrirTchat })

  return (
    <section className={styles.fil} {...balayer}>
      <EnTete
        className={styles.tete}
        partager="Découverte"
        tchat={{ nonLus, ouvrir: ouvrirTchat }}
      />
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
