/**
 * QUOI     — les hauts faits de la semaine (maquette du camp, 14/12) : un premier Fragment, un
 *            palier de lieux découverts ; on applaudit pour féliciter, ou un appui long choisit une
 *            autre émotion (17/12), une par personne.
 * POURQUOI — comme « Sur les chemins » : à même le parchemin, les mains en pastille. On ne
 *            s'applaudit pas soi-même : sur son propre haut fait, le compte se lit sans bouton.
 */
import etendard from '@/assets/ui/etendard.png'
import feuilleDeChene from '@/assets/ui/feuille-de-chene.svg'
import lieu from '@/assets/ui/lieu.svg'
import { ilYA } from '@/shared/lib/ilYA'
import { Avatar } from '@/shared/ui/Avatar'
import type { HautFait } from '../api/lireCamp'
import type { CleReaction } from '@/shared/lib/emotions'
import { PastilleEmotions } from '@/shared/ui/Emotions'
import styles from './Camp.module.css'

export function HautsFaits({
  faits,
  moi,
  onReagir,
}: {
  faits: HautFait[]
  moi: string | undefined
  onReagir: (fait: string, emotion: CleReaction | null) => void
}) {
  if (faits.length === 0) return null
  return (
    <section aria-label="Les hauts faits">
      <h2 className={styles.rubrique}>
        <img className={styles.rubriqueImage} src={etendard} alt="" />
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
            <PastilleEmotions
              emotions={h.emotions}
              nom={h.qui.nom}
              {...(h.qui.id !== moi && {
                onChoisir: (emotion: CleReaction | null) => {
                  onReagir(h.fait, emotion)
                },
              })}
            />
          </li>
        ))}
      </ul>
    </section>
  )
}
