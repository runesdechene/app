/**
 * QUOI     — « Autour du feu » (maquette « Tour du feu », 20/12) : les têtes des passés en deux jours
 *            (pâlies passé 24 h), depuis quand chacun est passé, un point vert sur qui est en ligne, un
 *            anneau autour de qui a un récit de la semaine : doré tant qu'il n'est pas lu, gris ensuite.
 *            Toucher une tête dorée ouvre son récit (comme une story, Uriel 21/12) ; une autre tête ouvre
 *            sa petite bulle : « Revoir son récit » s'il en a un, « Voir son profil », « Lui écrire ».
 * POURQUOI — le camp montre qu'il vit ; de là, on va vers quelqu'un en un geste.
 */
import { useGlisser } from '@/shared/hooks/useGlisser'
import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import profil from '@/assets/ui/menu-profil.svg'
import murmure from '@/assets/ui/murmure.svg'
import plume from '@/assets/ui/plume.svg'
import { useMoi } from '@/shared/hooks/useMoi'
import { depuis } from '@/shared/lib/ilYA'
import { Avatar } from '@/shared/ui/Avatar'
import type { Present } from '../api/lireCamp'
import type { Recit } from '../api/lireCampement'
import { gris } from '../lib/passage'
import { recitVu } from '../lib/vus'
import { placer, type Place } from '../lib/bulle'
import { Bulle, Choix } from './Bulle'
import styles from './AutourDuFeu.module.css'

type Ouverte = { present: Present; place: Place }

export function AutourDuFeu({
  presents,
  passes,
  conteurs,
}: {
  presents: Present[]
  passes: number
  conteurs: Map<string, Recit> // qui a un récit de moins de sept jours, et le dernier
}) {
  const [ouverte, setOuverte] = useState<Ouverte | null>(null)
  const [, setAdresse] = useSearchParams()
  const navigate = useNavigate()
  const moi = useMoi()?.id
  const glisser = useGlisser()
  return (
    <section className={styles.presence} aria-label="Autour du feu">
      <header className={styles.entete}>
        <h2 className={styles.titre}>Autour du feu</h2>
        <span className={styles.compte}>
          {passes} passé{passes > 1 ? 's' : ''} en deux jours
        </span>
      </header>
      <ul ref={glisser} className={styles.liste}>
        {presents.map((p, i) => {
          const recit = conteurs.get(p.id)
          const neuf = recit && !recitVu(recit.id)
          return (
            <li
              key={p.id}
              className={styles.passant}
              style={{ '--rang': String(i), '--gris': String(gris(p.vuA)) }}
            >
              <button
                type="button"
                className={styles.tete}
                data-conteur={recit && (neuf ? 'neuf' : 'vu')}
                aria-label={p.nom}
                onClick={(e) => {
                  if (neuf) setAdresse({ recit: recit.id })
                  else
                    setOuverte({
                      present: p,
                      place: placer(e.currentTarget),
                    })
                }}
              >
                <Avatar url={p.avatar} nom={p.nom} taille="moyen" />
                {p.enLigne && <i className={styles.point} />}
              </button>
              <b className={styles.nom}>{p.nom}</b>
              {p.enLigne ? (
                <small className={styles.la}>en ligne</small>
              ) : (
                p.vuA && <small className={styles.quand}>{depuis(p.vuA)}</small>
              )}
            </li>
          )
        })}
      </ul>
      {ouverte && (
        <Bulle
          nom={ouverte.present.nom}
          sousTitre={ouverte.present.titre}
          niveau={ouverte.present.niveau}
          place={ouverte.place}
          onFermer={() => {
            setOuverte(null)
          }}
        >
          {conteurs.has(ouverte.present.id) && (
            <Choix
              icone={plume}
              onClick={() => {
                setOuverte(null)
                setAdresse({ recit: conteurs.get(ouverte.present.id)?.id ?? '' })
              }}
            >
              {ouverte.present.id === moi ? 'Revoir mon récit' : 'Revoir son récit'}
            </Choix>
          )}
          <Choix
            icone={profil}
            onClick={() => void navigate(`/campement/explorateur/${ouverte.present.id}`)}
          >
            {ouverte.present.id === moi ? 'Voir mon profil' : 'Voir son profil'}
          </Choix>
          {ouverte.present.id !== moi && (
            <Choix
              icone={murmure}
              onClick={() => {
                setOuverte(null)
                setAdresse({ tchat: ouverte.present.id })
              }}
            >
              Lui écrire
            </Choix>
          )}
        </Bulle>
      )}
    </section>
  )
}
