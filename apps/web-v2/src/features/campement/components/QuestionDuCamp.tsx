/**
 * QUOI     — la question du camp (le sondage officiel), ouverte depuis le panneau « ? » du décor :
 *            une bulle de parchemin dont la pointe descend vers le panneau, sur un voile.
 * POURQUOI — maquette « Tour du feu » (20/12) : la question est un objet du décor, pas une carte du fil.
 */
import { useEffect } from 'react'
import { aLaTaille } from '@/shared/lib/image'
import type { Recit, Sondage as LeSondage } from '../api/lireCampement'
import { useGestesDuRecit } from '../hooks/useCampement'
import { jusquA } from '../lib/sondage'
import { Sondage } from './Sondage'
import styles from './QuestionDuCamp.module.css'

export function QuestionDuCamp({
  recit: r,
  sondage,
  onFermer,
}: {
  recit: Recit
  sondage: LeSondage
  onFermer: () => void
}) {
  const { voter } = useGestesDuRecit(r.id)
  useEffect(() => {
    const surTouche = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onFermer()
    }
    document.addEventListener('keydown', surTouche)
    return () => {
      document.removeEventListener('keydown', surTouche)
    }
  }, [onFermer])
  return (
    <>
      <div className={styles.voile} onClick={onFermer} />
      <section className={styles.question} role="dialog" aria-label="La question du camp">
        {r.photos[0] && <img className={styles.affiche} src={aLaTaille(r.photos[0], 600)} alt="" />}
        <div className={styles.corps}>
          <h2 className={styles.titre}>{sondage.question}</h2>
          <Sondage sondage={sondage} onVoter={voter} />
          <p className={styles.reste}>{jusquA(r.quand)}</p>
        </div>
      </section>
    </>
  )
}
