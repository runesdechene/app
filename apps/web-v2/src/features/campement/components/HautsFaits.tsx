/**
 * QUOI     — les hauts faits de la semaine (maquette du camp, 14/12) : un premier Fragment, un
 *            palier de lieux découverts ; on lève sa chope pour féliciter, à volonté.
 * POURQUOI — comme « Sur les chemins » : à même le parchemin, la chope en pastille. On ne trinque
 *            pas avec soi-même : sur son propre haut fait, le compte se lit sans bouton.
 */
import coupe from '@/assets/ui/coupe.svg'
import feuilleDeChene from '@/assets/ui/feuille-de-chene.svg'
import lieu from '@/assets/ui/lieu.svg'
import { ilYA } from '@/shared/lib/ilYA'
import { Avatar } from '@/shared/ui/Avatar'
import type { HautFait } from '../api/lireCamp'
import styles from './Camp.module.css'

export function HautsFaits({
  faits,
  moi,
  onLever,
}: {
  faits: HautFait[]
  moi: string | undefined
  onLever: (fait: string) => void
}) {
  if (faits.length === 0) return null
  return (
    <section aria-label="Les hauts faits">
      <h2 className={styles.rubrique}>
        <span className={styles.rubriqueIcone} style={{ '--icone': `url("${coupe}")` }} />
        Les hauts faits
      </h2>
      <ul className={styles.faits}>
        {faits.map((h) => (
          <li key={h.fait} className={styles.fait}>
            <span
              className={styles.picto}
              style={{ '--icone': `url("${h.genre === 'fragment' ? feuilleDeChene : lieu}")` }}
            />
            <Avatar url={h.qui.avatar} nom={h.qui.nom} taille="mini" />
            <p className={styles.texteFait}>
              <strong className={styles.quiFait}>{h.qui.nom}</strong>{' '}
              {h.genre === 'fragment'
                ? 'porte son premier Fragment,'
                : `a découvert son ${String(h.palier)}ᵉ lieu,`}{' '}
              <span className={styles.sujet}>{h.sujet}</span>
              <span className={styles.quand}>
                {h.genre === 'fragment' ? 'Bienvenue dans la Confrérie · ' : ''}
                {ilYA(h.quand)}
              </span>
            </p>
            {h.qui.id === moi ? (
              h.chopes > 0 && (
                <span className={styles.chope}>
                  <span className={styles.chopeIcone} aria-hidden="true" />
                  {h.chopes}
                </span>
              )
            ) : (
              <button
                type="button"
                className={styles.chope}
                aria-pressed={h.leve}
                aria-label={`Lever sa chope pour ${h.qui.nom} (${String(h.chopes)})`}
                onClick={() => {
                  onLever(h.fait)
                }}
              >
                <span className={styles.chopeIcone} aria-hidden="true" />
                {h.chopes > 0 && h.chopes}
              </button>
            )}
          </li>
        ))}
      </ul>
    </section>
  )
}
