/**
 * QUOI     — le Campement au téléphone (maquette « Tour du feu », 20-21/12) : les nouvelles en haut,
 *            « L'activité », « Autour du feu », puis le décor dessiné et ses deux paysages. Dans le décor, le
 *            panneau « ? » ouvre la question du camp ; le feu, « Aujourd'hui au camp ».
 * POURQUOI — le camp devient l'accueil : on y voit la vie de la plateforme d'un regard.
 * ATTENTION — le décor et tout ce qui y est posé glissent d'un paysage à l'autre (`data-loin`).
 *            La tente ouvre les annonces de la marque (le cap, les nouveautés, 22/12). Au second
 *            paysage, le tableau ouvre les quêtes ; le râtelier, sa promesse. Sans Fragment,
 *            les deux portent un cadenas et disent qu'ils sont réservés aux Porteurs (Uriel, 21-23/12).
 *            Glisser du doigt change de paysage sur le décor seulement. Sur ordinateur (maquette
 *            PC, 21/12), les deux paysages tiennent côte à côte, sous le titre du Campement.
 *            Au thème « hiver » (choisi dans le Hub), le décor passe à Noël, la neige tombe et le titre le dit.
 *            Au téléphone, le décor est figé et le feu (`Feu`) s'anime par-dessus : une image SVG animée
 *            se redessine entière et la scène ramait au défilement (Uriel, 21/12, `scripts/decor-fige.py`).
 *            Le PC garde le décor animé entier.
 */
import { useContext, useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { ReactNode, RefObject } from 'react'
import { createPortal } from 'react-dom'
import decor from '@/assets/ui/camp-decor.svg'
import decorFige from '@/assets/ui/camp-decor-fige.svg'
import decorHiver from '@/assets/ui/camp-decor-hiver.svg'
import decorHiverFige from '@/assets/ui/camp-decor-hiver-fige.svg'
import cadenas from '@/assets/ui/cadenas.svg'
import sablier from '@/assets/ui/sablier.svg'
import { useSurOrdinateur } from '@/shared/hooks/useSurOrdinateur'
import { Pastille } from '@/shared/ui/Pastille'
import { RacineDesFeuilles } from '@/shared/ui/racineDesFeuilles'
import type { Recit } from '../api/lireCampement'
import { useBalayer } from '../hooks/useBalayer'
import { useCamp } from '../hooks/useCamp'
import { useMarque } from '../hooks/useMarque'
import type { Quete } from '../api/quetes'
import { useTableau } from '../hooks/useQuetes'
import { useVoeux } from '../hooks/useVoeux'
import { useTheme } from '../hooks/useTheme'
import { Activite } from './Activite'
import { AujourdhuiAuCamp } from './AujourdhuiAuCamp'
import { AutourDuFeu } from './AutourDuFeu'
import { Feu } from './Feu'
import { conteurs, lesNouvelles } from '../lib/nouvelles'
import { marquerRecitVu, marquerVus, pasVus, recitVu } from '../lib/vus'
import { Neige } from './Neige'
import { Nouvelles } from './Nouvelles'
import { QuestionDuCamp } from './QuestionDuCamp'
import { Sapin } from './Sapin'
import { Annonce } from './Annonce'
import { Tableau } from './Tableau'
import { Tente } from './Tente'
import styles from './Scene.module.css'

export function Scene({ recits, porteur }: { recits: Recit[]; porteur: boolean }) {
  const camp = useCamp()
  const hiver = useTheme() === 'hiver'
  const [loin, setLoin] = useState(false)
  const [ouvert, setOuvert] = useState<
    'question' | 'feu' | 'tableau' | 'ratelier' | 'sapin' | 'tente' | null
  >(null)
  const [quete, setQuete] = useState<Quete | null>(null) // ouverte depuis les nouvelles
  const [lue, setLue] = useState<string | null>(null) // l'annonce ouverte depuis les nouvelles
  const balayer = useBalayer({
    gauche: () => {
      setLoin(true)
    },
    droite: () => {
      setLoin(false)
    },
  })
  const surOrdinateur = useSurOrdinateur()
  const scene = useEchelle(surOrdinateur ? 780 : 390)
  const auLoin = loin || surOrdinateur // sur ordinateur, le second paysage est toujours là
  const question = recits.find((r) => r.sondage?.officiel)
  // Chaque objet du décor porte une pastille quand il a du nouveau, sauf le feu, qui en aurait trop
  // (Uriel, 21/12) : la question pas encore ouverte, les quêtes et les vœux des autres pas encore vus.
  const tableau = useTableau(porteur)
  const quetes = porteur ? (tableau?.quetes.filter((q) => !q.mienne).map((q) => q.id) ?? []) : []
  const voeux = (useVoeux(hiver) ?? []).filter((v) => !v.mien).map((v) => v.id)
  const annonces = useMarque()
  const ouvrirLaTente = (id: string | null) => {
    marquerVus(
      'annonces',
      annonces.map((a) => a.id),
    )
    setLue(id)
    setOuvert('tente')
  }
  const fermer = () => {
    setOuvert(null)
    setQuete(null)
    setLue(null)
  }

  return (
    <article
      ref={scene}
      className={styles.scene}
      data-ordinateur={surOrdinateur || undefined}
      aria-label="Le camp"
    >
      {surOrdinateur && (
        <header className={styles.titre}>
          <h1 className={styles.nom}>{hiver ? 'Le Campement sous la neige' : 'Le Campement'}</h1>
          <p className={styles.phrase}>Toute la communauté Runes de Chêne en un seul endroit</p>
        </header>
      )}
      <Nouvelles
        nouvelles={lesNouvelles(camp?.nouvelles ?? [], recits, tableau?.quetes ?? [], annonces)}
        onQuete={(q) => {
          setQuete(q)
          setOuvert('tableau')
        }}
        onAnnonce={(a) => {
          ouvrirLaTente(a.id)
        }}
      />
      {camp && (
        <>
          <Activite activite={camp.activite} />
          <AutourDuFeu presents={camp.presents} passes={camp.passes} conteurs={conteurs(recits)} />
        </>
      )}

      {/* Le geste reste au décor : il ne remonte pas jusqu'au Registre. */}
      <div
        className={styles.terrain}
        data-loin={loin || undefined}
        data-hiver={hiver || undefined}
        onTouchStart={(e) => {
          e.stopPropagation()
          balayer.onTouchStart(e)
        }}
        onTouchEnd={(e) => {
          e.stopPropagation()
          balayer.onTouchEnd(e)
        }}
      >
        <img className={styles.decor} src={leDecor(hiver, surOrdinateur)} alt="" />
        {hiver && <Neige />}
        <div className={styles.paysages}>
          {!surOrdinateur && <Feu />}
          {question && (
            <button
              type="button"
              className={styles.panneau}
              aria-label="Ouvrir la question du camp"
              onClick={() => {
                marquerRecitVu(question.id)
                setOuvert('question')
              }}
            >
              <Panneau />
              <span className={styles.pastille}>
                <Pastille count={recitVu(question.id) ? 0 : 1} />
              </span>
            </button>
          )}
          {hiver && (
            <button
              type="button"
              className={styles.sapin}
              aria-label="Le sapin des vœux"
              onClick={() => {
                marquerVus('voeux', voeux)
                setOuvert('sapin')
              }}
            >
              <span className={styles.pastille}>
                <Pastille count={pasVus('voeux', voeux)} />
              </span>
            </button>
          )}
          <button
            type="button"
            className={styles.tente}
            aria-label="La tente de la marque"
            onClick={() => {
              ouvrirLaTente(null)
            }}
          >
            <span className={styles.pastille}>
              <Pastille
                count={pasVus(
                  'annonces',
                  annonces.map((a) => a.id),
                )}
              />
            </span>
          </button>
          <button
            type="button"
            className={styles.feu}
            aria-label="Aujourd’hui au camp"
            onClick={() => {
              setOuvert('feu')
            }}
          />
          <button
            type="button"
            className={styles.tableau}
            aria-label="Le tableau de quêtes"
            tabIndex={auLoin ? 0 : -1}
            onClick={() => {
              marquerVus('quetes', quetes)
              setOuvert('tableau')
            }}
          >
            {porteur ? (
              <span className={styles.pastille}>
                <Pastille count={pasVus('quetes', quetes)} />
              </span>
            ) : (
              <i className={styles.etat} style={{ '--icone': `url("${cadenas}")` }} />
            )}
          </button>
          <button
            type="button"
            className={styles.ratelier}
            aria-label="Le râtelier"
            tabIndex={auLoin ? 0 : -1}
            onClick={() => {
              setOuvert('ratelier')
            }}
          >
            <i
              className={styles.etat}
              style={{ '--icone': `url("${porteur ? sablier : cadenas}")` }}
            />
          </button>
        </div>
        {!surOrdinateur && (
          <>
            <button
              type="button"
              className={styles.passage}
              data-sens="aller"
              aria-label="Aller au camp d’entraînement"
              onClick={() => {
                setLoin(true)
              }}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M9 5L16 12L9 19" />
              </svg>
              <span className={styles.pastille}>
                <Pastille count={pasVus('quetes', quetes)} />
              </span>
            </button>
            <button
              type="button"
              className={styles.passage}
              data-sens="retour"
              aria-label="Revenir au feu"
              onClick={() => {
                setLoin(false)
              }}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M15 5L8 12L15 19" />
              </svg>
            </button>
          </>
        )}
      </div>

      {/* Au téléphone, chaque bulle se pose dans la coquille ; sur ordinateur, dans un calque calé
          sur la scène, au-dessus de leur objet. Dans les deux cas, le voile couvre toute l'appli. */}
      <Calque scene={scene} actif={surOrdinateur && ouvert !== null && ouvert !== 'feu'}>
        {ouvert === 'question' && question?.sondage && (
          <QuestionDuCamp
            recit={question}
            sondage={question.sondage}
            hiver={hiver}
            onFermer={fermer}
          />
        )}
        {ouvert === 'tableau' &&
          (porteur ? (
            <Tableau quete={quete} onFermer={fermer} />
          ) : (
            <Annonce
              objet="tableau"
              titre="Réservé aux Porteurs"
              phrase="Un Fragment de Runes de Chêne ouvre le tableau de quêtes."
              onFermer={fermer}
            />
          ))}
        {ouvert === 'sapin' && <Sapin onFermer={fermer} />}
        {ouvert === 'tente' && <Tente lue={lue} onFermer={fermer} />}
        {ouvert === 'ratelier' && (
          <Annonce
            objet="ratelier"
            titre={porteur ? 'Quelque chose se trame par ici' : 'Réservé aux Porteurs'}
            phrase={
              porteur
                ? 'Bientôt, une boutique réservée aux Porteurs'
                : 'Un Fragment de Runes de Chêne ouvre le râtelier.'
            }
            onFermer={fermer}
          />
        )}
      </Calque>
      {ouvert === 'feu' && camp && (
        <AujourdhuiAuCamp nouvelles={camp.nouvelles} onFermer={fermer} />
      )}
    </article>
  )
}

// Le calque des bulles sur ordinateur : monté dans la coquille (son voile passe sur le tchat et la
// barre, Uriel, 22/12), calé sur la scène pour que chaque pointe vise encore son objet.
function Calque({
  scene,
  actif,
  children,
}: {
  scene: RefObject<HTMLElement | null>
  actif: boolean
  children: ReactNode
}) {
  const racine = useContext(RacineDesFeuilles)
  const calque = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const el = calque.current
    const sous = scene.current
    if (!el || !sous || !racine) return
    const caler = () => {
      const cadre = sous.getBoundingClientRect()
      const coquille = racine.getBoundingClientRect()
      el.style.left = `${String(cadre.left - coquille.left)}px`
      el.style.top = `${String(cadre.top - coquille.top)}px`
      el.style.width = `${String(cadre.width)}px`
      el.style.height = `${String(cadre.height)}px`
      el.style.setProperty('--echelle', sous.style.getPropertyValue('--echelle'))
      // Le haut de l'écran, mesuré dans le calque : une bulle s'y centre même si la scène a défilé.
      el.style.setProperty('--vue-haut', `${String(coquille.top - cadre.top)}px`)
    }
    caler()
    const observateur = new ResizeObserver(caler)
    observateur.observe(sous)
    return () => {
      observateur.disconnect()
    }
  }, [scene, racine, actif])
  if (!actif || !racine) return children
  return createPortal(
    <div ref={calque} className={styles.calque} data-ordinateur>
      <RacineDesFeuilles.Provider value={null}>{children}</RacineDesFeuilles.Provider>
    </div>,
    racine,
  )
}

function leDecor(hiver: boolean, surOrdinateur: boolean) {
  if (hiver) return surOrdinateur ? decorHiver : decorHiverFige
  return surOrdinateur ? decor : decorFige
}

// Un paysage est dessiné pour 390 px de large : `--echelle` étire le décor à la largeur de
// l'écran, un paysage au téléphone, les deux sur ordinateur.
function useEchelle(largeur: number) {
  const ref = useRef<HTMLElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const etirer = () => {
      el.style.setProperty('--echelle', String(el.clientWidth / largeur))
    }
    etirer()
    const observateur = new ResizeObserver(etirer)
    observateur.observe(el)
    return () => {
      observateur.disconnect()
    }
  }, [largeur])
  return ref
}

// Le panneau « ? » de la maquette, dessiné en ligne : posé en image, sa lueur serait coupée à sa
// boîte et le « ? » perdrait le Bebas Neue de la page.
function Panneau() {
  return (
    <svg viewBox="0 0 80 84" width="80" height="84" aria-hidden="true">
      <defs>
        <radialGradient id="panneau-lueur">
          <stop offset="0" stopColor="#ffd67a" stopOpacity="1" />
          <stop offset=".45" stopColor="#fbc766" stopOpacity=".6" />
          <stop offset="1" stopColor="#f9cd7c" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse className={styles.aura} cx="40" cy="33" rx="40" ry="33" fill="url(#panneau-lueur)" />
      <ellipse cx="41" cy="77" rx="13" ry="3" fill="#57463a" opacity=".35" />
      <path fill="#6b5340" d="M37 10L43 9L44 77L36 77Z" />
      <path fill="#8a6d52" d="M37 10L39.5 9.6L39.5 77L36 77Z" />
      <path fill="#7d624a" d="M14 17L65 14L67 47L15 50Z" />
      <path fill="none" stroke="#5d4634" strokeWidth="1" d="M14.5 28L65.7 25M14.8 39L66.4 36" />
      <path
        fill="#fff3d3"
        d="M21 19L59 17C58 21 60 24 59 29C58.5 34 61 38 60 43C50 45 33 44 22 46C23 40 20 35 21 30C22 26 20 23 21 19Z"
      />
      <circle cx="40" cy="20" r="1.5" fill="#5d4634" />
      <text
        x="40.5"
        y="40"
        textAnchor="middle"
        fontSize="21"
        className={styles.signe}
        fill="#a94842"
      >
        ?
      </text>
      <g fill="#fff6d8">
        <path
          className={styles.eclat}
          d="M63 9l1.6 4.4 4.4 1.6-4.4 1.6-1.6 4.4-1.6-4.4-4.4-1.6 4.4-1.6z"
        />
        <path
          className={[styles.eclat, styles.eclatSecond].join(' ')}
          d="M15 41l1.2 3.3 3.3 1.2-3.3 1.2-1.2 3.3-1.2-3.3-3.3-1.2 3.3-1.2z"
        />
      </g>
    </svg>
  )
}
