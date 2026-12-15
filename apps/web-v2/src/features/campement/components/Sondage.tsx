/**
 * QUOI     — le sondage posé sur un récit (tranche 3) : la question, puis un choix par ligne.
 *            Avant de voter, on touche un choix ; après, chaque ligne montre sa part, le sien
 *            souligné, et on peut encore changer d'avis.
 * POURQUOI — les voix ne se voient qu'après avoir voté (mig 617), pour ne pas suivre la foule.
 */
import type { Sondage as LeSondage } from '../api/lireCampement'
import styles from './Sondage.module.css'

export function Sondage({
  sondage: s,
  onVoter,
}: {
  sondage: LeSondage
  onVoter: (choix: number) => void
}) {
  const total = s.voix?.reduce((a, b) => a + b, 0) ?? 0
  return (
    // Un double toucher sur un choix ne lève pas la chope du récit.
    <div
      className={styles.sondage}
      onDoubleClick={(e) => {
        e.stopPropagation()
      }}
    >
      <p className={styles.question}>{s.question}</p>
      {s.choix.map((c, i) => {
        const voix = s.voix?.[i]
        const part = voix === undefined || total === 0 ? 0 : Math.round((voix / total) * 100)
        return (
          <button
            key={i} // deux choix peuvent s'écrire pareil
            type="button"
            className={[styles.choix, s.monVote === i + 1 && styles.mien].filter(Boolean).join(' ')}
            style={{ '--part': `${String(part)}%` }}
            aria-pressed={s.monVote === i + 1}
            onClick={() => {
              onVoter(i + 1)
            }}
          >
            <span>{c}</span>
            {s.voix && <span>{part} %</span>}
          </button>
        )
      })}
    </div>
  )
}
