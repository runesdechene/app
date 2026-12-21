/**
 * QUOI     — « Autour du feu » (maquette « Tour du feu », 20/12) : les têtes des derniers passés,
 *            depuis quand chacun est passé, un point vert sur qui est en ligne, un anneau autour de qui a
 *            un récit de la semaine : doré tant qu'il n'est pas lu, gris ensuite.
 *            Toucher une tête dorée ouvre son récit (comme une story, Uriel 21/12) ; une autre tête ouvre
 *            sa petite bulle : « Revoir son récit » s'il en a un, « Voir son profil », « Lui écrire ».
 * POURQUOI — le camp montre qu'il vit ; de là, on va vers quelqu'un en un geste.
 * ATTENTION — la bulle se pose en `position: fixed` au-dessus de la tête : la rangée défile en
 *            travers et couperait tout ce qui en dépasse.
 */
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
import { recitVu } from '../lib/recitsVus'
import styles from './AutourDuFeu.module.css'

type Ouverte = { present: Present; gauche: number; pointe: number; haut: number }

const LARGEUR_BULLE = 206
const MARGE = 12

// La bulle reste dans l'écran ; sa pointe, elle, vise toujours la tête.
function placer(tete: DOMRect) {
  const centre = tete.left + tete.width / 2
  const gauche = Math.min(
    Math.max(centre - LARGEUR_BULLE / 2, MARGE),
    window.innerWidth - LARGEUR_BULLE - MARGE,
  )
  return { gauche, pointe: centre - gauche, haut: tete.top }
}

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
  return (
    <section className={styles.presence} aria-label="Autour du feu">
      <header className={styles.entete}>
        <h2 className={styles.titre}>Autour du feu</h2>
        <span className={styles.compte}>
          {passes} passé{passes > 1 ? 's' : ''} aujourd’hui
        </span>
      </header>
      <ul className={styles.liste}>
        {presents.map((p, i) => {
          const recit = conteurs.get(p.id)
          const neuf = recit && !recitVu(recit.id)
          return (
            <li key={p.id} className={styles.passant} style={{ '--rang': String(i) }}>
              <button
                type="button"
                className={styles.tete}
                data-conteur={recit && (neuf ? 'neuf' : 'vu')}
                aria-label={p.nom}
                disabled={p.id === moi}
                onClick={(e) => {
                  if (neuf) setAdresse({ recit: recit.id })
                  else
                    setOuverte({ present: p, ...placer(e.currentTarget.getBoundingClientRect()) })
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
        <>
          <div
            className={styles.voile}
            onClick={() => {
              setOuverte(null)
            }}
          />
          <div
            className={styles.bulle}
            role="dialog"
            aria-label={ouverte.present.nom}
            style={{
              '--x': `${String(ouverte.gauche)}px`,
              '--y': `${String(ouverte.haut)}px`,
              '--pointe': `${String(ouverte.pointe)}px`,
            }}
          >
            <b className={styles.bulleNom}>{ouverte.present.nom}</b>
            {conteurs.has(ouverte.present.id) && (
              <button
                type="button"
                className={styles.choix}
                onClick={() => {
                  setOuverte(null)
                  setAdresse({ recit: conteurs.get(ouverte.present.id)?.id ?? '' })
                }}
              >
                <i className={styles.icone} style={{ '--icone': `url("${plume}")` }} />
                Revoir son récit
              </button>
            )}
            <button
              type="button"
              className={styles.choix}
              onClick={() => void navigate(`/campement/explorateur/${ouverte.present.id}`)}
            >
              <i className={styles.icone} style={{ '--icone': `url("${profil}")` }} />
              Voir son profil
            </button>
            <button
              type="button"
              className={styles.choix}
              onClick={() => {
                setOuverte(null)
                setAdresse({ tchat: ouverte.present.id })
              }}
            >
              <i className={styles.icone} style={{ '--icone': `url("${murmure}")` }} />
              Lui écrire
            </button>
          </div>
        </>
      )}
    </section>
  )
}
