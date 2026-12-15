/**
 * QUOI     — l'énigme posée sur un récit (tranche 3, maquette du fil) : un badge, puis une
 *            réponse par ligne. On répond une fois : la bonne passe au vert, la mienne au rouge si
 *            elle est fausse. L'auteur voit la bonne et combien l'ont trouvée.
 * POURQUOI — on répond dans le récit, sans quitter le fil ; la base garde la bonne réponse
 *            jusqu'au verdict (mig 618).
 */
import type { Enigme as LEnigme } from '../api/lireCampement'
import styles from './Sondage.module.css'

const XP_ENIGME = 1 // ce que le jeu donne à qui trouve (déclencheur trg_xp_enigma_ins)

function badge(e: LEnigme, auteur: boolean) {
  if (auteur) {
    return e.trouvee === 0
      ? 'Énigme · personne encore'
      : `Énigme · trouvée par ${String(e.trouvee)}`
  }
  if (e.maReponse === null) return 'Énigme'
  return e.maReponse === e.reponse ? `Trouvée · +${String(XP_ENIGME)} XP` : 'Pas cette fois'
}

export function Enigme({
  enigme: e,
  auteur,
  onRepondre,
}: {
  enigme: LEnigme
  auteur: boolean
  onRepondre: (reponse: string) => void
}) {
  const fermee = auteur || e.maReponse !== null
  return (
    <div className={styles.couche}>
      <span className={styles.badge}>{badge(e, auteur)}</span>
      <p className={styles.question}>{e.question}</p>
      {e.choix.map((c, i) => (
        <button
          key={i}
          type="button"
          className={[
            styles.choix,
            c === e.reponse && styles.juste,
            c === e.maReponse && c !== e.reponse && styles.fausse,
          ]
            .filter(Boolean)
            .join(' ')}
          disabled={fermee}
          onClick={() => {
            onRepondre(c)
          }}
        >
          <span className={styles.nom}>{c}</span>
        </button>
      ))}
    </div>
  )
}
