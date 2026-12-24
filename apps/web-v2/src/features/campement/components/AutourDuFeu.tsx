/**
 * QUOI     — « Autour du feu » (maquette « Tour du feu », 20/12) : les têtes des passés en deux jours
 *            (pâlies passé 24 h), depuis quand chacun est passé, un point vert sur qui est en ligne, un
 *            anneau autour de qui a un récit de la semaine : doré tant qu'il n'est pas lu, gris ensuite.
 *            Toucher une tête dorée ouvre son récit (comme une story, Uriel 21/12) ; une autre tête ouvre
 *            sa petite bulle : son titre, son niveau, son mot du jour (un texte ou un vocal, sur lequel on
 *            réagit), « Revoir son récit » s'il en a un, « Voir son profil », « @Mentionner » (le Registre,
 *            « @Nom » déjà écrit, en réponse à son mot s'il en a un, 676), « Murmurer ». Dans ma
 *            bulle, écrire ou dire mon mot. Sous l'heure de passage, le début du mot, ou son vocal à écouter.
 * POURQUOI — le camp montre qu'il vit ; de là, on va vers quelqu'un en un geste.
 */
import { useGlisser } from '@/shared/hooks/useGlisser'
import { useCallback, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import profil from '@/assets/ui/menu-profil.svg'
import micro from '@/assets/ui/micro.svg'
import murmure from '@/assets/ui/murmure.svg'
import vingtQuatre from '@/assets/ui/vingt-quatre-heures.svg'
import registre from '@/assets/ui/onglet-messages.svg'
import plume from '@/assets/ui/plume.svg'
import { useMoi } from '@/shared/hooks/useMoi'
import { depuis } from '@/shared/lib/ilYA'
import { Avatar } from '@/shared/ui/Avatar'
import { PastilleEmotions } from '@/shared/ui/Emotions'
import type { Present } from '../api/lireCamp'
import type { Recit } from '../api/lireCampement'
import { useGestesDuMot } from '../hooks/useCamp'
import { gris } from '../lib/passage'
import { recitVu } from '../lib/vus'
import { placer, type Place } from '../lib/bulle'
import { REGISTRE, useOuvrirLeTchat } from '../hooks/useOuvrirLeTchat'
import { Bulle, Choix } from './Bulle'
import { MotAuCamp, type Facon } from './MotAuCamp'
import { MotVoix } from '@/shared/ui/MotVoix'
import styles from './AutourDuFeu.module.css'

// L'identifiant, pas la personne : la bulle suit le camp relu (une réaction, un mot posé).
type Ouverte = { id: string; place: Place }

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
  const ouvrirLeTchat = useOuvrirLeTchat()
  const navigate = useNavigate()
  const moi = useMoi()?.id
  const glisser = useGlisser()
  const { reagir } = useGestesDuMot()
  const [facon, setFacon] = useState<Facon | null>(null)
  const fermerLaFeuille = useCallback(() => {
    setFacon(null)
  }, [])
  const present = ouverte && presents.find((p) => p.id === ouverte.id)
  const aMoi = present?.id === moi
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
              {p.mot && (
                <span className={styles.motDessous}>
                  {p.mot.voix ? (
                    <MotVoix src={p.mot.voix} nom={p.nom} clair court />
                  ) : (
                    <button
                      type="button"
                      className={styles.motDebut}
                      onClick={(e) => {
                        setOuverte({ id: p.id, place: placer(e.currentTarget) })
                      }}
                    >
                      {p.mot.texte}
                    </button>
                  )}
                </span>
              )}
              <button
                type="button"
                className={styles.tete}
                data-conteur={recit && (neuf ? 'neuf' : 'vu')}
                aria-label={p.nom}
                onClick={(e) => {
                  if (neuf) setAdresse({ recit: recit.id })
                  else setOuverte({ id: p.id, place: placer(e.currentTarget) })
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
      {ouverte && present && (
        <Bulle
          nom={present.nom}
          sousTitre={present.titre}
          niveau={present.niveau}
          place={ouverte.place}
          onFermer={() => {
            setOuverte(null)
          }}
        >
          {present.mot && (
            <div className={styles.mot}>
              {present.mot.voix ? (
                <MotVoix src={present.mot.voix} nom={present.nom} clair />
              ) : (
                <p className={styles.motTexte}>{present.mot.texte}</p>
              )}
              <PastilleEmotions
                emotions={present.mot.emotions}
                nom={`le mot de ${present.nom}`}
                personnes={present.mot.reactions}
                {...(!aMoi && {
                  onChoisir: (emotion) => {
                    reagir(present.id, emotion)
                  },
                })}
              />
            </div>
          )}
          {aMoi && (
            <>
              <Choix
                icone={plume}
                fin={vingtQuatre}
                onClick={() => {
                  setOuverte(null)
                  setFacon('ecrire')
                }}
              >
                Note manuscrite
              </Choix>
              <Choix
                icone={micro}
                fin={vingtQuatre}
                onClick={() => {
                  setOuverte(null)
                  setFacon('parler')
                }}
              >
                Note vocale
              </Choix>
            </>
          )}
          {conteurs.has(present.id) && (
            <Choix
              icone={plume}
              onClick={() => {
                setOuverte(null)
                setAdresse({ recit: conteurs.get(present.id)?.id ?? '' })
              }}
            >
              {aMoi ? 'Revoir mon récit' : 'Revoir son récit'}
            </Choix>
          )}
          <Choix
            icone={profil}
            onClick={() => void navigate(`/campement/explorateur/${present.id}`)}
          >
            {aMoi ? 'Voir mon profil' : 'Voir son profil'}
          </Choix>
          {!aMoi && (
            <Choix
              icone={registre}
              onClick={() => {
                setOuverte(null)
                ouvrirLeTchat(REGISTRE, present.id, present.mot !== null)
              }}
            >
              @Mentionner
            </Choix>
          )}
          {!aMoi && (
            <Choix
              icone={murmure}
              onClick={() => {
                setOuverte(null)
                ouvrirLeTchat(present.id)
              }}
            >
              Murmurer
            </Choix>
          )}
        </Bulle>
      )}
      {facon && (
        <MotAuCamp
          facon={facon}
          monMot={presents.find((p) => p.id === moi)?.mot ?? null}
          onFermer={fermerLaFeuille}
        />
      )}
    </section>
  )
}
