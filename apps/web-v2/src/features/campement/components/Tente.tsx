/**
 * QUOI     — la tente du camp (maquette « Marque-tente », 22/12) : une bulle de parchemin qui prend
 *            tout l'écran (16 px d'air, sans pointe). En haut, le cap (la direction de la marque) et ses deux
 *            appels ; dessous, les nouveautés en affiches, MARQUE puis APP. Toucher une affiche la lit.
 * POURQUOI — la marque parle au camp depuis sa tente : une direction à la fois (Uriel, 22/12).
 * ATTENTION — les appels du cap ne changent pas (Uriel, 22/12) : tous deux ouvrent un murmure à
 *            l'auteur du cap. Le murmure passe devant : la bulle attend, cachée, qu'on en revienne.
 *            Une affiche à image forte (la marque) prend toute la carte ; une nouveauté de l'appli
 *            pose son image au-dessus des mots (cartes « AB », Uriel, 22/12).
 */
import { useContext, useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { useSearchParams } from 'react-router'
import appareil from '@/assets/ui/appareil-photo.svg'
import chevron from '@/assets/ui/chevron.svg'
import croix from '@/assets/ui/croix.svg'
import etendard from '@/assets/ui/camp-etendard.webp'
import plume from '@/assets/ui/plume.svg'
import { useSurOrdinateur } from '@/shared/hooks/useSurOrdinateur'
import { aLaTaille } from '@/shared/lib/image'
import { blocsDuTexte } from '@/shared/lib/texte'
import { Avatar } from '@/shared/ui/Avatar'
import { PastilleEmotions } from '@/shared/ui/Emotions'
import { RacineDesFeuilles } from '@/shared/ui/racineDesFeuilles'
import { rangerLaTente, type AnnonceDeLaMarque } from '../api/marque'
import { useMarque, useReactionsALAnnonce } from '../hooks/useMarque'
import styles from './Tente.module.css'

const APPELS = ['Envoyer un contenu', 'Faire une proposition'] as const

const leJour = (quand: string) =>
  new Date(quand).toLocaleDateString('fr', { day: 'numeric', month: 'long' })

// `lue` : ouverte d'emblée sur une annonce, depuis les nouvelles.
export function Tente({ lue, onFermer }: { lue: string | null; onFermer: () => void }) {
  const { cap, nouveautes } = rangerLaTente(useMarque())
  const [ouverte, setOuverte] = useState<string | null>(lue)
  const [adresse, setAdresse] = useSearchParams()
  const racine = useContext(RacineDesFeuilles)
  const surOrdinateur = useSurOrdinateur()

  useEffect(() => {
    const surTouche = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onFermer()
    }
    document.addEventListener('keydown', surTouche)
    return () => {
      document.removeEventListener('keydown', surTouche)
    }
  }, [onFermer])

  // Au téléphone, le tchat ouvert passe devant : la bulle attend, cachée, qu'on en revienne. Sur
  // ordinateur, il vit à côté du camp : la bulle reste (22/12, `?tchat` cachait la tente et le tableau).
  if (!surOrdinateur && adresse.has('tchat')) return null
  // Le cap ne se lit pas à part : il est la tente elle-même (ouvert depuis les nouvelles, on y arrive).
  const annonce = nouveautes.find((a) => a.id === ouverte) ?? null
  const bulle = (
    <>
      <div className={styles.voile} onClick={onFermer} />
      <section className={styles.bulle} role="dialog" aria-label="La tente de la marque">
        {annonce ? (
          <>
            <button
              type="button"
              className={styles.rond}
              aria-label="Revenir à la tente"
              onClick={() => {
                setOuverte(null)
              }}
            >
              <i className={styles.revenir} style={{ '--icone': `url("${chevron}")` }} />
            </button>
            <Lecture annonce={annonce} />
          </>
        ) : (
          <>
            <button type="button" className={styles.rond} aria-label="Fermer" onClick={onFermer}>
              <i style={{ '--icone': `url("${croix}")` }} />
            </button>
            <div className={styles.defile}>
              {cap && (
                <Cap
                  cap={cap}
                  onAppel={() => {
                    if (cap.auteur) setAdresse({ tchat: cap.auteur.id })
                  }}
                />
              )}
              {nouveautes.length > 0 && (
                <ul className={styles.affiches}>
                  {nouveautes.map((a) => (
                    <li key={a.id}>
                      <Affiche
                        annonce={a}
                        onLire={() => {
                          setOuverte(a.id)
                        }}
                      />
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </>
        )}
      </section>
    </>
  )
  return racine ? createPortal(bulle, racine) : bulle
}

// Le cap, une harangue (Uriel, 22/12) : centré, impérial, sur la photo de l'étendard (ou la sienne),
// sous un voile où montent des braises. On y réagit sous le texte, comme à un message
// (migration 669) ; les deux appels ouvrent un murmure à son auteur.
function Cap({ cap, onAppel }: { cap: AnnonceDeLaMarque; onAppel: () => void }) {
  const { reactions, reagir } = useReactionsALAnnonce(cap.id)
  return (
    <article className={styles.cap}>
      <img
        className={styles.fondCap}
        src={cap.image ? aLaTaille(cap.image, 1040) : etendard}
        alt=""
      />
      <i className={styles.braises} aria-hidden="true" />
      <i className={styles.rose} aria-hidden="true" />
      <small className={styles.pretitreCap}>Le cap de la marque</small>
      <h2 className={styles.titreCap}>{cap.titre}</h2>
      {blocsDuTexte(cap.texte.replaceAll('**', '')).map(
        (b, i) => b.sorte === 'paragraphe' && <p key={i}>{b.texte}</p>,
      )}
      {reactions && (
        <div className={styles.reactions}>
          <PastilleEmotions
            emotions={reactions.emotions}
            nom="le cap"
            onChoisir={reagir}
            personnes={reactions.personnes}
          />
        </div>
      )}
      {cap.auteur && (
        <footer className={styles.signature}>
          <Avatar url={cap.auteur.avatar} nom={cap.auteur.nom} taille="petit" />
          <span>
            <b>{cap.auteur.nom}</b>, Créateur de Runes de Chêne · le {leJour(cap.quand)}
          </span>
        </footer>
      )}
      {cap.auteur && (
        <div className={styles.appels}>
          {APPELS.map((appel, i) => (
            <button key={appel} type="button" className={styles.appel} onClick={onAppel}>
              <i style={{ '--icone': `url("${i === 0 ? appareil : plume}")` }} />
              {appel}
            </button>
          ))}
        </div>
      )}
    </article>
  )
}

function Affiche({ annonce: a, onLire }: { annonce: AnnonceDeLaMarque; onLire: () => void }) {
  return (
    <button type="button" className={styles.affiche} data-sorte={a.sorte} onClick={onLire}>
      {a.image && <img className={styles.image} src={aLaTaille(a.image, 360)} alt="" />}
      <span className={styles.mots}>
        <small className={styles.pretitre}>{a.sorte === 'app' ? 'App' : 'Marque'}</small>
        <b className={styles.titreAffiche}>{a.titre}</b>
        <span className={styles.quand}>{leJour(a.quand)}</span>
      </span>
    </button>
  )
}

function Lecture({ annonce: a }: { annonce: AnnonceDeLaMarque }) {
  return (
    <div className={styles.defile}>
      {a.image && <img className={styles.couverture} src={aLaTaille(a.image, 360)} alt="" />}
      <article className={styles.lecture}>
        <small className={styles.pretitreLu}>
          {a.sorte === 'app' ? 'App' : 'Marque'},{' '}
          {leJour(a.quand)}
        </small>
        <h2 className={styles.titreLu}>{a.titre}</h2>
        {blocsDuTexte(a.texte.replaceAll('**', '')).map((b, i) =>
          b.sorte === 'paragraphe' ? (
            <p key={i}>{b.texte}</p>
          ) : (
            <ul key={i} className={styles.liste}>
              {b.points.map((p, j) => (
                <li key={j}>
                  {p.tete && <strong>{p.tete}</strong>}
                  {p.reste}
                </li>
              ))}
            </ul>
          ),
        )}
        {a.lien && (
          <a className={styles.lien} href={a.lien.url} target="_blank" rel="noreferrer">
            {a.lien.libelle}
          </a>
        )}
      </article>
    </div>
  )
}
