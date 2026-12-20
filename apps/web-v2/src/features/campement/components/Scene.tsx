/**
 * QUOI     — le Campement au téléphone (maquette « Tour du feu », 20/12) : les nouvelles en haut,
 *            « Autour du feu », puis le décor dessiné et ses deux paysages. Dans le décor, le
 *            panneau « ? » ouvre la question du camp ; le feu, « Aujourd'hui au camp ».
 * POURQUOI — le camp devient l'accueil : on y voit la vie de la plateforme d'un regard.
 * ATTENTION — tout ce qui est posé dans le décor glisse d'un bloc d'un paysage à l'autre
 *            (`data-loin`). Le second paysage (tableau, râtelier) prend vie aux tranches 5 et 7.
 *            Glisser du doigt change de paysage sur le décor seulement. Sans Fragment (`visiteur`),
 *            la flèche porte un cadenas : elle et le glissement ouvrent la porte en fenêtre.
 */
import { useState } from 'react'
import { createPortal } from 'react-dom'
import decor from '@/assets/ui/camp-decor.svg'
import cadenas from '@/assets/ui/cadenas.svg'
import chevron from '@/assets/ui/chevron.svg'
import panneau from '@/assets/ui/camp-panneau.svg'
import type { Recit } from '../api/lireCampement'
import { useBalayer } from '../hooks/useBalayer'
import { useCamp } from '../hooks/useCamp'
import { AujourdhuiAuCamp } from './AujourdhuiAuCamp'
import { AutourDuFeu } from './AutourDuFeu'
import { conteurs, lesNouvelles } from '../lib/nouvelles'
import { Nouvelles } from './Nouvelles'
import { Porte } from './Porte'
import { QuestionDuCamp } from './QuestionDuCamp'
import styles from './Scene.module.css'

export type Visiteur = { porteurs: number; avatars: string[] }

export function Scene({ recits, visiteur }: { recits: Recit[]; visiteur?: Visiteur }) {
  const camp = useCamp(!visiteur)
  const [loin, setLoin] = useState(false)
  const [ouvert, setOuvert] = useState<'question' | 'feu' | 'porte' | null>(null)
  const allerLoin = () => {
    if (visiteur) setOuvert('porte')
    else setLoin(!loin)
  }
  const balayer = useBalayer({
    gauche: () => {
      if (visiteur) setOuvert('porte')
      else setLoin(true)
    },
    droite: () => {
      setLoin(false)
    },
  })
  const question = recits.find((r) => r.sondage?.officiel)
  const fermer = () => {
    setOuvert(null)
  }

  return (
    <article className={styles.scene} aria-label="Le camp">
      <Nouvelles nouvelles={lesNouvelles(camp?.nouvelles ?? [], recits)} />
      {camp && (
        <AutourDuFeu presents={camp.presents} passes={camp.passes} conteurs={conteurs(recits)} />
      )}

      {/* Le geste reste au décor : il ne remonte pas jusqu'au Registre. */}
      <div
        className={styles.terrain}
        data-loin={loin || undefined}
        onTouchStart={(e) => {
          e.stopPropagation()
          balayer.onTouchStart(e)
        }}
        onTouchEnd={(e) => {
          e.stopPropagation()
          balayer.onTouchEnd(e)
        }}
      >
        <div className={styles.paysages}>
          <img className={styles.decor} src={decor} alt="" />
          {question && (
            <button
              type="button"
              className={styles.panneau}
              aria-label="Ouvrir la question du camp"
              onClick={() => {
                setOuvert('question')
              }}
            >
              <img src={panneau} alt="" />
            </button>
          )}
          <button
            type="button"
            className={styles.feu}
            aria-label="Aujourd’hui au camp"
            onClick={() => {
              setOuvert('feu')
            }}
          />
        </div>
        <button
          type="button"
          className={styles.passage}
          aria-label={loin ? 'Revenir au feu' : 'Aller au camp d’entraînement'}
          onClick={allerLoin}
        >
          <i
            className={styles.fleche}
            style={{ '--icone': `url("${visiteur ? cadenas : chevron}")` }}
          />
        </button>
      </div>

      {ouvert === 'question' && question?.sondage && (
        <QuestionDuCamp recit={question} sondage={question.sondage} onFermer={fermer} />
      )}
      {ouvert === 'porte' &&
        visiteur &&
        // Hors de la coquille : la fenêtre couvre aussi la barre du bas.
        createPortal(
          <Porte porteurs={visiteur.porteurs} avatars={visiteur.avatars} onFermer={fermer} />,
          document.body,
        )}
      {ouvert === 'feu' && camp && (
        <AujourdhuiAuCamp nouvelles={camp.nouvelles} onFermer={fermer} />
      )}
    </article>
  )
}
