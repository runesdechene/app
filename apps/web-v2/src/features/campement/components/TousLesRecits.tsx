/**
 * QUOI     — « Tous les récits » : ceux qui ont quitté le fil après leurs 7 jours, du plus récent
 *            au plus ancien, en plein écran comme dans le fil ; « Plus anciens » au bout.
 * POURQUOI — un récit ne meurt pas, il rejoint l'archive (Uriel, 14/12 : un vieux récit doit
 *            pouvoir se relire). On y trinque encore.
 */
import { useTousLesRecits } from '../hooks/useTousLesRecits'
import { Recit } from './Recit'
import styles from './TousLesRecits.module.css'

export function TousLesRecits() {
  const { recits, erreur, encore, suite } = useTousLesRecits()

  if (erreur) return <p className={styles.vide}>L’archive ne répond pas. Réessaie plus tard.</p>
  if (!recits) return null
  if (recits.length === 0) {
    return <p className={styles.vide}>Aucun récit n’a encore quitté le feu.</p>
  }

  return (
    <div className={styles.defile}>
      {recits.map((r) => (
        <Recit key={r.id} recit={r} />
      ))}
      {encore && (
        <div className={styles.fin}>
          <button type="button" className={styles.suite} onClick={suite}>
            Plus anciens
          </button>
        </div>
      )}
    </div>
  )
}
