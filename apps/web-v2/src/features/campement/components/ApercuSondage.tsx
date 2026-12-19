/**
 * QUOI     — l'aperçu du sondage dans le partage (maquette du 18/12) : la question et ses choix sur
 *            sa première photo (sans photo, l'image du camp), signés de son auteur ou de Runes de Chêne.
 * POURQUOI — on voit que sa photo sert de fond avant de partager. Il se regarde, il ne se touche pas.
 */
import feu from '@/assets/ui/entree-campement.webp'
import type { Brouillon } from '../lib/couche'
import { RUNES_DE_CHENE } from '../lib/signataire'
import { Sondage } from './Sondage'
import styles from './Partager.module.css'

export function ApercuSondage({
  brouillon: b,
  photo,
  nom,
}: {
  brouillon: Brouillon
  photo: string | null
  nom: string
}) {
  return (
    <>
      <p className={styles.libelle}>
        {photo ? 'LE CAMP VOTERA SUR TA PHOTO' : 'LE CAMP VOTERA AINSI'}
      </p>
      <div className={styles.apercuSondage} inert>
        <img className={styles.fond} src={photo ?? feu} alt="" />
        <p className={styles.signataire}>{b.officiel ? `${RUNES_DE_CHENE.nom} · Officiel` : nom}</p>
        <p className={styles.question}>{b.question.trim() || 'Ta question'}</p>
        <Sondage
          sondage={{
            question: b.question,
            choix: b.choix.map((c, i) => c.trim() || `Choix ${String(i + 1)}`),
            officiel: b.officiel,
            monVote: null,
            votants: 0,
            voix: null,
          }}
          onVoter={() => undefined}
        />
      </div>
    </>
  )
}
