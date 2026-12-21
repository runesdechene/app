/**
 * QUOI     — un récit en plein écran (maquette du fil, 14/12) : son fond (les photos, la voix, ou
 *            le texte sur parchemin), en haut qui, ce que ça lui fait, le titre, ce que ça lui
 *            évoque (avec un sondage, sa question prend la place du titre) ; en bas son sondage ou son énigme, à droite son émotion, et pour son auteur
 *            « Retirer ».
 *            Un sondage seul s'ouvre pareil, sur sa photo ou sur l'image du camp.
 * POURQUOI — il se lit comme une story (Uriel, 16/12) : ses photos, ses pages, la légende toujours en haut. Toucher
 *            à droite ou glisser vers la gauche avance, l'inverse revient ; au-delà, `onSuivant` et
 *            `onPrecedent` (le récit d'à côté). Au téléphone (`Conteur`), un minuteur avance
 *            seul ; un sondage, une énigme, une voix ou une vidéo l'arrête : on y répond, on l'écoute.
 *            L'émotion se donne de son bouton : un toucher applaudit, un appui long choisit (Uriel,
 *            17/12) ; le bouton bat, des cœurs s'envolent, un clic (16/12).
 *            Au-dessus, la bulle des commentaires (mig 655, Uriel 21/12 : « échanger de manière
 *            pérenne sur un récit ») : elle ouvre leur feuille, et le minuteur attend qu'on la ferme.
 * ATTENTION — la feuille ouverte vit dans l'adresse (`mots`) : le retour du téléphone la ferme, et
 *            « Écrire » sous une carte de récit l'ouvre d'emblée. Elle se pose hors de l'article,
 *            pour que ses glissés ne tournent pas les pages.
 */
import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import feu from '@/assets/ui/entree-campement.webp'
import bulle from '@/assets/ui/camp-ecrire.svg'
import corbeille from '@/assets/ui/corbeille.svg'
import lieuIcone from '@/assets/ui/lieu.svg'
import { Avatar } from '@/shared/ui/Avatar'
import { Button } from '@/shared/ui/Button'
import { Carnet } from '@/shared/ui/Carnet'
import { Envols } from '@/shared/ui/Envols'
import { Feuille } from '@/shared/ui/Feuille'
import { useEnvols } from '@/shared/hooks/useEnvols'
import { cliquer } from '@/shared/lib/son'
import { Question } from '@/shared/ui/Question'
import { aLaTaille } from '@/shared/lib/image'
import { ilYA } from '@/shared/lib/ilYA'
import type { Recit as LeRecit } from '../api/lireCampement'
import { emotionDe, total, type CleReaction } from '@/shared/lib/emotions'
import { useBalayer } from '../hooks/useBalayer'
import { useCarnetDuRecit } from '../hooks/useCarnetDuRecit'
import { useGestesDuRecit } from '../hooks/useCampement'
import { useMinuteur } from '../hooks/useMinuteur'
import { useReagir } from '@/shared/hooks/useReagir'
import { enPages, lecture } from '../lib/pages'
import { jusquA } from '../lib/sondage'
import { marquerRecitVu } from '../lib/vus'
import { signataire } from '../lib/signataire'
import { Palette, Signe } from '@/shared/ui/Emotions'
import { Enigme } from './Enigme'
import { Pages } from './Pages'
import { Sondage } from './Sondage'
import { Video } from './Video'
import { Voix } from './Voix'
import styles from './Recit.module.css'

// La ligne du bas : ce qui se pose par-dessus (sinon le format), quand, et où.
function meta(r: LeRecit) {
  const quoi = r.sondage
    ? r.sondage.officiel
      ? 'Sondage officiel'
      : 'Sondage'
    : r.enigme
      ? 'Énigme'
      : format(r)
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
  const [applaudi, setApplaudi] = useState(false) // le dernier geste : les mains montent à l'écran
  const { envols, lancer, finir } = useEnvols()
  const [retirer, setRetirer] = useState(false)
  const [adresse, setAdresse] = useSearchParams()
  const commentaires = adresse.has('mots')
  const carnet = useCarnetDuRecit(r.id)
  const fermerCommentaires = () => {
    setAdresse((a) => {
      a.delete('mots')
      return a
    })
  }
  // Ouvert, il est vu : son anneau s'éteint (Uriel, 17/12).
  useEffect(() => {
    marquerRecitVu(r.id)
  }, [r.id])
  const emotion = emotionDe(r.emotion)
  const qui = signataire(r)
  const photos = r.seul && r.photos.length === 0 ? [feu] : r.photos
  // Un récit tout en texte, trop long pour un écran, se lit page par page.
  const pages = seulementDuTexte(r) ? enPages(r.texte ?? '') : []
  const enPagesMultiples = pages.length > 1
  // Les étapes : une par photo, ou une par page ; sinon le récit seul.
  const etapes = r.photos.length > 1 ? r.photos.length : enPagesMultiples ? pages.length : 1
  const [etape, setEtape] = useState(0)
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
  const duree = enPagesMultiples ? lecture(pages[etape] ?? '') : PHOTO
  useMinuteur(minuteur && !attend && !commentaires ? String(etape) : null, duree, avancer)
  const mienne = r.emotions.mienne
  const reagir = useReagir(mienne, (cle: CleReaction | null) => {
    gestes.reagir(cle)
    if (!cle) return
    cliquer()
    lancer()
    setApplaudi(cle === 'applaudir')
    setTrinque((n) => n + 1)
  })

  return (
    <>
      <article
        className={[
          styles.recit,
          (r.sondage ?? r.enigme) && styles.couvert,
          seulementDuTexte(r) && styles.surParchemin,
        ]
          .filter(Boolean)
          .join(' ')}
        {...balayer}
      >
        {photos.length > 0 ? (
          <div className={styles.photos} style={{ '--rang': String(etape) }}>
            {photos.map((p) => (
              <img key={p} src={aLaTaille(p, 400)} alt="" className={styles.photo} />
            ))}
          </div>
        ) : r.video ? (
          <div className={styles.photos}>
            <Video src={r.video} />
          </div>
        ) : r.voix ? (
          <Voix src={r.voix} />
        ) : enPagesMultiples ? (
          <Pages pages={pages} page={etape} duree={minuteur ? duree : null} />
        ) : (
          <div className={styles.parchemin}>
            <p className={styles.texte}>{r.texte}</p>
          </div>
        )}
        {/* Toucher à gauche revient, à droite avance ; la vidéo garde son toucher (le son). */}
        {!r.video && (
          <>
            <button
              type="button"
              className={styles.avant}
              aria-label="Précédent"
              onClick={reculer}
            />
            <button type="button" className={styles.apres} aria-label="Suivant" onClick={avancer} />
          </>
        )}
        {/* Sur chaque photo, chaque page : en haut qui raconte, le titre, quand ; en bas le cœur (Uriel, 16/12). */}
        <>
          <div className={styles.voile} />

          <div className={styles.gestes}>
            <button
              type="button"
              className={styles.geste}
              disabled={r.moi}
              aria-label="Applaudir ce récit, appui long pour une autre émotion"
              aria-pressed={mienne !== null}
              {...reagir.bouton}
            >
              <span
                key={trinque} // à chaque émotion donnée, le bouton bat de nouveau
                className={[
                  styles.rond,
                  styles.coeur,
                  mienne && styles.leve,
                  trinque > 0 && styles.bat,
                ]
                  .filter(Boolean)
                  .join(' ')}
              >
                <Signe cle={mienne ?? 'applaudir'} />
              </span>
              {total(r.emotions)}
              <Envols envols={envols} onFin={finir} />
            </button>
            {reagir.ancre && (
              <Palette
                ancre={reagir.ancre}
                mienne={mienne}
                onChoisir={reagir.choisir}
                onFermer={reagir.fermer}
              />
            )}
            <button
              type="button"
              className={styles.geste}
              aria-label="Les commentaires du récit"
              onClick={() => {
                setAdresse((a) => {
                  a.set('mots', '1')
                  return a
                })
              }}
            >
              <span className={[styles.rond, styles.bulle].join(' ')}>
                <img src={bulle} alt="" />
              </span>
              {carnet.carnet?.total ?? 0}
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
                aria-label={r.seul ? 'Retirer mon sondage' : 'Retirer mon récit'}
              >
                <span className={styles.rond} style={{ '--icone': `url("${corbeille}")` }} />
              </button>
            )}
          </div>

          <div className={styles.haut}>
            <p className={styles.qui}>
              <Avatar url={qui.avatar} nom={qui.nom} taille="petit" />
              <span>
                <strong>{qui.nom}</strong>
                {emotion && (
                  <span className={styles.emotion}> · {`${emotion.emoji} ${emotion.nom}`}</span>
                )}
              </span>
            </p>
            <h2 className={styles.titre}>{r.sondage?.question ?? r.titre}</h2>
            {r.sondage && !r.seul && <p className={styles.sousTitre}>{r.titre}</p>}
            {r.evocation && <p className={styles.evocation}>{r.evocation}</p>}
            <p className={styles.meta}>{meta(r)}</p>
          </div>

          {(r.sondage ?? r.enigme) && (
            <div className={styles.legende}>
              {r.sondage && <Sondage sondage={r.sondage} onVoter={gestes.voter} />}
              {r.enigme && <Enigme enigme={r.enigme} auteur={r.moi} onRepondre={gestes.repondre} />}
            </div>
          )}
        </>

        {trinque > 0 && applaudi && (
          <span key={trinque} className={styles.trinque} aria-hidden>
            <Signe cle="applaudir" />
          </span>
        )}

        {retirer && (
          <Question
            titre={r.seul ? 'Retirer ton sondage ?' : 'Retirer ton récit ?'}
            explication={
              r.seul
                ? 'Il quitte le camp, avec ses votes.'
                : 'Il quitte le camp et n’apparaîtra plus dans Tous les récits.'
            }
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

      {commentaires && carnet.carnet && (
        <Feuille titre="Les commentaires du récit" onFermer={fermerCommentaires}>
          <div className={styles.commentaires}>
            <Carnet
              carnet={carnet.carnet}
              actions={{
                ecrire: carnet.ecrire.mutate,
                enCours: carnet.ecrire.isPending,
                erreur: carnet.ecrire.error,
                aimer: carnet.aimer,
                effacer: carnet.effacer,
              }}
              titre="Commentaires"
              chapo="Ce que le camp en dit…"
              indication="Laisse un mot sur ce récit…"
            />
          </div>
        </Feuille>
      )}
    </>
  )
}
