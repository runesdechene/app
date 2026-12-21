/**
 * QUOI     — la question du camp (le sondage officiel), ouverte depuis le panneau « ? » du décor :
 *            une bulle de parchemin dont la pointe descend vers le panneau, sur un voile.
 * POURQUOI — maquette « Tour du feu » (20/12) : la question est un objet du décor, pas une carte du fil.
 * ATTENTION — posée dans la racine des feuilles : le voile couvre toute l'appli, comme sur la maquette.
 */
import { useContext, useEffect } from 'react'
import { createPortal } from 'react-dom'
import { aLaTaille } from '@/shared/lib/image'
import { RacineDesFeuilles } from '@/shared/ui/racineDesFeuilles'
import type { Recit, Sondage as LeSondage } from '../api/lireCampement'
import { useGestesDuRecit } from '../hooks/useCampement'
import { jusquA } from '../lib/sondage'
import { Sondage } from './Sondage'
import styles from './QuestionDuCamp.module.css'

export function QuestionDuCamp({
  recit: r,
  sondage,
  hiver,
  onFermer,
}: {
  recit: Recit
  sondage: LeSondage
  hiver: boolean
  onFermer: () => void
}) {
  const { voter } = useGestesDuRecit(r.id)
  const racine = useContext(RacineDesFeuilles)
  useEffect(() => {
    const surTouche = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onFermer()
    }
    document.addEventListener('keydown', surTouche)
    return () => {
      document.removeEventListener('keydown', surTouche)
    }
  }, [onFermer])
  const bulle = (
    <>
      <div className={styles.voile} onClick={onFermer} />
      <section
        className={styles.question}
        role="dialog"
        aria-label="La question du camp"
        data-vote={sondage.monVote !== null || undefined}
        data-hiver={hiver || undefined}
      >
        {r.photos[0] && <img className={styles.affiche} src={aLaTaille(r.photos[0], 600)} alt="" />}
        <div className={styles.corps}>
          <h2 className={styles.titre}>{sondage.question}</h2>
          <Sondage sondage={sondage} onVoter={voter} surParchemin />
          <p className={styles.reste}>
            {sondage.monVote !== null && `${String(sondage.votants)} voix, `}
            {jusquA(r.quand)}
          </p>
        </div>
      </section>
    </>
  )
  return racine ? createPortal(bulle, racine) : bulle
}
