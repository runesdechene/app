/**
 * QUOI     — un récit en plein écran (maquette du fil, 14/12) : son fond (les photos, la voix, ou
 *            le texte sur parchemin), puis en bas qui, ce que ça lui fait, le titre, ce que ça lui
 *            évoque, et au-dessus son sondage ou son énigme ; à droite la chope, et pour son
 *            auteur « Retirer ».
 * POURQUOI — il se lit comme une story (Uriel, 16/12) : ses photos, ses pages, puis la fin. Toucher
 *            à droite ou glisser vers la gauche avance, l'inverse revient ; au-delà, `onSuivant` et
 *            `onPrecedent` (le récit d'à côté). Dans la lecture d'un conteur, un minuteur avance
 *            seul ; un sondage, une énigme, une voix ou une vidéo l'arrête : on y répond, on l'écoute.
 *            La chope se lève de son bouton.
 */
import { useState } from 'react'
import { Link } from 'react-router'
import coupe from '@/assets/ui/coupe.svg'
import corbeille from '@/assets/ui/corbeille.svg'
import lieuIcone from '@/assets/ui/lieu.svg'
import { Avatar } from '@/shared/ui/Avatar'
import { Button } from '@/shared/ui/Button'
import { Question } from '@/shared/ui/Question'
import { aLaTaille } from '@/shared/lib/image'
import { ilYA } from '@/shared/lib/ilYA'
import type { Recit as LeRecit } from '../api/lireCampement'
import { emotionDe } from '../lib/emotions'
import { useBalayer } from '../hooks/useBalayer'
import { useGestesDuRecit } from '../hooks/useCampement'
import { useMinuteur } from '../hooks/useMinuteur'
import { enPages, lecture } from '../lib/pages'
import { jusquA } from '../lib/sondage'
import { Enigme } from './Enigme'
import { Pages } from './Pages'
import { Sondage } from './Sondage'
import { Video } from './Video'
import { Voix } from './Voix'
import styles from './Recit.module.css'

// La ligne du bas : ce qui se pose par-dessus (sinon le format), quand, et où.
function meta(r: LeRecit) {
  const quoi = r.sondage ? 'Sondage' : r.enigme ? 'Énigme' : format(r)
  const quand = r.sondage ? jusquA(r.quand) : ilYA(r.quand)
  const ou = r.lieu ? `relié à ${r.lieu.nom}` : r.zone?.nom
  return [quoi, quand, ou].filter(Boolean).join(' · ')
}

const seulementDuTexte = (r: LeRecit) =>
  r.photos.length === 0 && !r.video && !r.voix && !r.sondage && !r.enigme && Boolean(r.texte)

function format(r: LeRecit) {
  if (r.photos.length > 1) return `${String(r.photos.length)} photos`
  if (r.photos.length === 1) return 'Photo'
  if (r.video) return 'Vidéo'
  if (r.voix) return 'Voix'
  return 'Texte'
}

const PHOTO = 5000 // une photo, ou un récit sans rien à lire, reste ce temps à l'écran

export function Recit({
  recit: r,
  minuteur = false,
  onSuivant,
  onPrecedent,
}: {
  recit: LeRecit
  minuteur?: boolean
  onSuivant?: () => void
  onPrecedent?: () => void
}) {
  const gestes = useGestesDuRecit(r.id)
  const [trinque, setTrinque] = useState(0)
  const [retirer, setRetirer] = useState(false)
  const emotion = emotionDe(r.emotion)
  // Un récit tout en texte, trop long pour un écran, se lit page par page ; le titre vient à la fin.
  const pages = seulementDuTexte(r) ? enPages(r.texte ?? '') : []
  // Les étapes : une par photo, ou une par page plus la fin (le titre) ; sinon le récit seul.
  const etapes = r.photos.length > 1 ? r.photos.length : pages.length > 1 ? pages.length + 1 : 1
  const [etape, setEtape] = useState(0)
  const enLecture = pages.length > 1 && etape < pages.length
  const avancer = () => {
    if (etape < etapes - 1) setEtape(etape + 1)
    else onSuivant?.()
  }
  const reculer = () => {
    if (etape > 0) setEtape(etape - 1)
    else onPrecedent?.()
  }
  const balayer = useBalayer({ gauche: avancer, droite: reculer })
  const attend = Boolean(r.sondage ?? r.enigme ?? r.voix ?? r.video)
  const duree = enLecture ? lecture(pages[etape] ?? '') : PHOTO
  useMinuteur(minuteur && !attend ? String(etape) : null, duree, avancer)
  const lever = () => {
    if (r.moi) return
    gestes.lever()
    setTrinque((n) => n + 1)
  }

  return (
    <article
      className={[styles.recit, (r.sondage ?? r.enigme) && styles.couvert]
        .filter(Boolean)
        .join(' ')}
      {...balayer}
    >
      {r.photos.length > 0 ? (
        <div className={styles.photos} style={{ '--rang': String(etape) }}>
          {r.photos.map((p) => (
            <img key={p} src={aLaTaille(p, 400)} alt="" className={styles.photo} />
          ))}
        </div>
      ) : r.video ? (
        <div className={styles.photos}>
          <Video src={r.video} />
        </div>
      ) : r.voix ? (
        <Voix src={r.voix} />
      ) : pages.length > 1 ? (
        <Pages
          pages={pages}
          page={etape}
          titre={r.titre}
          duree={minuteur && enLecture ? duree : null}
          auteur={{
            nom: r.auteur.nom,
            avatar: r.auteur.avatar,
            emotion: emotion && `${emotion.emoji} ${emotion.nom}`,
          }}
        />
      ) : (
        <div className={styles.parchemin}>
          <p className={styles.texte}>{r.texte}</p>
        </div>
      )}
      {/* Toucher à gauche revient, à droite avance ; la vidéo garde son toucher (le son). */}
      {!r.video && (
        <>
          <button type="button" className={styles.avant} aria-label="Précédent" onClick={reculer} />
          <button type="button" className={styles.apres} aria-label="Suivant" onClick={avancer} />
        </>
      )}
      {/* Pendant la lecture, rien par-dessus la page : le titre et les gestes viennent à la fin. */}
      {!enLecture && (
        <>
          <div className={styles.voile} />

          <div className={styles.gestes}>
            <button
              type="button"
              className={styles.geste}
              onClick={lever}
              disabled={r.moi}
              aria-label="Lever sa chope pour féliciter"
            >
              <span
                className={[styles.rond, r.leve && styles.leve].filter(Boolean).join(' ')}
                style={{ '--icone': `url("${coupe}")` }}
              />
              {r.chopes}
            </button>
            {(r.lieu ?? r.zone) && (
              <Link
                to={
                  r.lieu
                    ? `/campement/lieu/${r.lieu.id}`
                    : `/carte?centre=${String(r.zone?.lat)},${String(r.zone?.lng)},11`
                }
                className={styles.geste}
                aria-label="Voir sur la Carte"
              >
                <span className={styles.rond} style={{ '--icone': `url("${lieuIcone}")` }} />
                Carte
              </Link>
            )}
            {r.moi && (
              <button
                type="button"
                className={styles.geste}
                onClick={() => {
                  setRetirer(true)
                }}
                aria-label="Retirer mon récit"
              >
                <span className={styles.rond} style={{ '--icone': `url("${corbeille}")` }} />
              </button>
            )}
          </div>

          <div className={styles.legende}>
            {r.sondage && <Sondage sondage={r.sondage} onVoter={gestes.voter} />}
            {r.enigme && <Enigme enigme={r.enigme} auteur={r.moi} onRepondre={gestes.repondre} />}
            <p className={styles.qui}>
              <Avatar url={r.auteur.avatar} nom={r.auteur.nom} taille="petit" />
              <span>
                <strong>{r.auteur.nom}</strong>
                {emotion && (
                  <span className={styles.emotion}> · {`${emotion.emoji} ${emotion.nom}`}</span>
                )}
              </span>
            </p>
            <h2 className={styles.titre}>{r.titre}</h2>
            {r.evocation && <p className={styles.evocation}>{r.evocation}</p>}
            <p className={styles.meta}>{meta(r)}</p>
          </div>
        </>
      )}

      {trinque > 0 && (
        <span
          key={trinque}
          className={styles.trinque}
          style={{ '--icone': `url("${coupe}")` }}
          aria-hidden
        />
      )}

      {retirer && (
        <Question
          titre="Retirer ton récit ?"
          explication="Il quitte le camp et n’apparaîtra plus dans Tous les récits."
          onFermer={() => {
            setRetirer(false)
          }}
        >
          <Button onClick={gestes.retirer}>Retirer</Button>
          <Button
            kind="discret"
            onClick={() => {
              setRetirer(false)
            }}
          >
            Garder
          </Button>
        </Question>
      )}
    </article>
  )
}
