/**
 * QUOI     — le sondage posé sur un récit (tranche 3) : un choix par ligne. Avant de voter, on
 *            touche un choix ; après, chaque ligne montre sa part, le sien marqué, et on peut
 *            encore changer d'avis ; un clin d'œil et le nombre de voix suivent.
 * POURQUOI — les voix ne se voient qu'après avoir voté (mig 617), pour ne pas suivre la foule.
 */
import type { Sondage as LeSondage } from '../api/lireCampement'
import { clinDOeil, parts } from '../lib/sondage'
import styles from './Sondage.module.css'

export function Sondage({
  sondage: s,
  onVoter,
}: {
  sondage: LeSondage
  onVoter: (choix: number) => void
}) {
  const p = parts(s.voix)
  const clin = clinDOeil(s)
  return (
    <div className={styles.couche}>
      {s.choix.map((c, i) => (
        <button
          key={i} // deux choix peuvent s'écrire pareil
          type="button"
          className={[styles.choix, s.monVote === i + 1 && styles.mien].filter(Boolean).join(' ')}
          aria-pressed={s.monVote === i + 1}
          onClick={() => {
            onVoter(i + 1)
          }}
        >
          <span className={styles.barre} style={{ '--part': `${String(p?.[i] ?? 0)}%` }} />
          <span className={styles.nom}>{c}</span>
          {p && <span className={styles.part}>{p[i]} %</span>}
        </button>
      ))}
      {clin && <p className={styles.clin}>{clin}</p>}
      {p && <p className={styles.votants}>{s.votants} voix</p>}
    </div>
  )
}
