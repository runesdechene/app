/**
 * QUOI     — les réactions d'un lieu sous les crédits (maquette Figma « Lieu — aimer » B, 30/09) :
 *            « Féliciter Luna et Mathéo », puis la rangée de ceux qui ont réagi (elle ouvre la liste).
 *            La pastille d'émotions du haut de la fiche est commune (`shared/ui/Emotions`).
 * POURQUOI — Uriel, 30/09 : aimer un lieu félicite ceux qui l'ont fait. Depuis le 24/12, une
 *            réaction par compte, comme partout : un toucher applaudit (ou retire), un appui long
 *            choisit l'émotion. Sur son propre lieu, on lit ses réactions sans pouvoir réagir.
 */
import { useReagir } from '@/shared/hooks/useReagir'
import { lesPlusDonnees, total, type CleReaction } from '@/shared/lib/emotions'
import { Avatar } from '@/shared/ui/Avatar'
import { Palette, Signe } from '@/shared/ui/Emotions'
import type { ReactionsDuLieu } from '../api/lieu'
import { libelleFeliciter, phraseDesCoeurs } from '../lib/coeurs'
import styles from './CoeursLieu.module.css'

type Proprietes = {
  coeurs: ReactionsDuLieu
  onChoisir?: ((cle: CleReaction | null) => void) | undefined // absent : son propre lieu
  onVoir: () => void
  auteurs: string[]
}

export function CoeursDesAuteurs({ coeurs, onChoisir, onVoir, auteurs }: Proprietes) {
  const reagir = useReagir(coeurs.emotions.mienne, (cle) => onChoisir?.(cle))
  const n = total(coeurs.emotions)
  const tete = coeurs.personnes.slice(0, 3)
  // Ma réaction d'abord, pour que je la voie ; puis les plus données, trois au plus.
  const { mienne } = coeurs.emotions
  const signes = [
    ...new Set([...(mienne ? [mienne] : []), ...lesPlusDonnees(coeurs.emotions)]),
  ].slice(0, 3)
  return (
    <div className={styles.auteurs}>
      {onChoisir && (
        <button
          type="button"
          className={styles.feliciter}
          aria-pressed={coeurs.emotions.mienne !== null}
          {...reagir.bouton}
        >
          <span className={styles.signes}>
            {(signes.length > 0 ? signes : (['applaudir'] as const)).map((cle) => (
              <Signe key={cle} cle={cle} />
            ))}
          </span>
          <span className={styles.libelle}>{libelleFeliciter(auteurs)}</span>
          {n > 0 && n}
        </button>
      )}
      {reagir.ancre && (
        <Palette
          ancre={reagir.ancre}
          mienne={coeurs.emotions.mienne}
          onChoisir={onChoisir && reagir.choisir}
          onFermer={reagir.fermer}
        />
      )}
      {tete.length > 0 && (
        <button type="button" className={styles.qui} onClick={onVoir}>
          <span className={styles.visages}>
            {tete.map((p) => (
              <Avatar key={p.id} url={p.avatar} nom={p.nom} taille="mini" />
            ))}
          </span>
          <span>{phraseDesCoeurs(coeurs.personnes)}</span>
          <span aria-hidden="true">›</span>
        </button>
      )}
    </div>
  )
}
