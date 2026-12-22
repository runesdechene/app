/**
 * QUOI     — les nouvelles du camp en carrousel (maquette « Tour du feu », 20/12) : une carte au
 *            centre, la première calée à gauche. Un lieu ajouté (sa photo redessinée), un haut fait
 *            (la coupe), un nouveau Porteur (« Souhaiter la bienvenue »), un récit (sa photo, ou sa
 *            reliure), une quête de la marque (sa photo, ou son emblème), une annonce de la marque
 *            (elle ouvre la tente). Sous chaque carte, écrire et réagir. En haut de l'écran, un filtre : lieux,
 *            communauté, récits, tous pris d'abord (Uriel, 21/12). Sur ordinateur, des flèches.
 * POURQUOI — on arrive au camp pour voir ce qui s'y passe (Uriel, 20/12) : les nouvelles d'abord.
 * ATTENTION — « écrire » ouvre le carnet de passage d'un lieu ; ailleurs, le Registre du camp, « @Nom »
 *            déjà écrit dans le champ (`?mention`).
 */
import { useGlisser } from '@/shared/hooks/useGlisser'
import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router'
import chevron from '@/assets/ui/chevron.svg'
import coupe from '@/assets/ui/coupe.svg'
import embleme from '@/assets/ui/embleme.png'
import lieu from '@/assets/ui/lieu.svg'
import ecrire from '@/assets/ui/camp-ecrire.svg'
import { useSurOrdinateur } from '@/shared/hooks/useSurOrdinateur'
import { distanceKm, formatDistance } from '@/shared/lib/distance'
import { ilYA } from '@/shared/lib/ilYA'
import { useMaPosition } from '@/shared/hooks/useMaPosition'
import { aLaTaille } from '@/shared/lib/image'
import { PastilleEmotions } from '@/shared/ui/Emotions'
import { Avatar } from '@/shared/ui/Avatar'
import type { Nouvelle } from '../api/lireCamp'
import type { AnnonceDeLaMarque } from '../api/marque'
import type { Recit } from '../api/lireCampement'
import type { Quete } from '../api/quetes'
import { useGestesDuRecit } from '../hooks/useCampement'
import { SORTES, sorteDe, type Sorte, type UneNouvelle } from '../lib/nouvelles'
import { REGISTRE, useOuvrirLeTchat } from '../hooks/useOuvrirLeTchat'
import { ReagirALaNouvelle } from './ReagirALaNouvelle'
import styles from './Nouvelles.module.css'

export function Nouvelles({
  nouvelles,
  onQuete,
  onAnnonce,
}: {
  nouvelles: UneNouvelle[]
  onQuete: (q: Quete) => void
  onAnnonce: (a: AnnonceDeLaMarque) => void
}) {
  const [sortes, setSortes] = useState<ReadonlySet<Sorte>>(new Set(SORTES.map((s) => s.cle)))
  const surOrdinateur = useSurOrdinateur()
  const liste = useRef<HTMLUListElement>(null)
  const glisser = useGlisser()
  const [bords, setBords] = useState({ debut: true, fin: false })
  const montrees = nouvelles.filter((n) => sortes.has(sorteDe(n)))
  // La rangée est aimantée : quand une nouvelle plus récente arrive devant (le camp, les récits et
  // le tableau se chargent l'un après l'autre), le navigateur garde la carte aimantée et la rangée
  // s'ouvre décalée. On revient au début, sur la plus récente (Uriel, 21/12).
  const premiere = montrees[0]?.cle
  useEffect(() => {
    liste.current?.scrollTo({ left: 0 })
  }, [premiere])
  if (nouvelles.length === 0) return null
  // Sur ordinateur, on avance aux flèches : la souris ne fait pas défiler en travers.
  const defiler = (sens: 1 | -1) => {
    const l = liste.current
    l?.scrollBy({ left: sens * l.clientWidth * 0.8, behavior: 'smooth' })
  }
  const mesurer = (l: HTMLUListElement) => {
    setBords({ debut: l.scrollLeft < 4, fin: l.scrollLeft + l.clientWidth >= l.scrollWidth - 4 })
  }
  const basculer = (cle: Sorte) => {
    const suite = new Set(sortes)
    if (!suite.delete(cle)) suite.add(cle)
    setSortes(suite)
  }
  return (
    <>
      <div className={styles.filtres} role="group" aria-label="Montrer">
        {SORTES.map((s) => (
          <button
            key={s.cle}
            type="button"
            className={styles.filtre}
            aria-pressed={sortes.has(s.cle)}
            onClick={() => {
              basculer(s.cle)
            }}
          >
            <i className={styles.picto} style={{ '--icone': `url("${s.icone}")` }} />
            {s.nom}
          </button>
        ))}
      </div>
      <section className={styles.nouvelles} aria-label="Les nouvelles">
        {surOrdinateur && (
          <>
            <button
              type="button"
              className={styles.defiler}
              data-sens="avant"
              aria-label="Nouvelles précédentes"
              disabled={bords.debut}
              style={{ '--icone': `url("${chevron}")` }}
              onClick={() => {
                defiler(-1)
              }}
            />
            <button
              type="button"
              className={styles.defiler}
              data-sens="apres"
              aria-label="Nouvelles suivantes"
              disabled={bords.fin}
              style={{ '--icone': `url("${chevron}")` }}
              onClick={() => {
                defiler(1)
              }}
            />
          </>
        )}
        <ul
          ref={(l) => {
            liste.current = l
            glisser(l)
          }}
          className={styles.liste}
          onScroll={(e) => {
            mesurer(e.currentTarget)
          }}
        >
          {montrees.map((n) => (
            <li key={n.cle} className={styles.element}>
              {'recit' in n ? (
                <CarteRecit recit={n.recit} />
              ) : 'annonce' in n ? (
                <CarteAnnonce
                  annonce={n.annonce}
                  onOuvrir={() => {
                    onAnnonce(n.annonce)
                  }}
                />
              ) : 'quete' in n ? (
                <CarteQuete
                  quete={n.quete}
                  onOuvrir={() => {
                    onQuete(n.quete)
                  }}
                />
              ) : (
                <CarteNouvelle nouvelle={n.nouvelle} />
              )}
            </li>
          ))}
        </ul>
      </section>
    </>
  )
}

function CarteNouvelle({ nouvelle: n }: { nouvelle: Nouvelle }) {
  const navigate = useNavigate()
  const ici = useMaPosition()
  const ouvrirLeTchat = useOuvrirLeTchat()
  switch (n.genre) {
    case 'ajout':
      return (
        <>
          <div className={styles.lieuNeuf}>
            {/* Toute la carte ouvre le lieu ; seule la signature ouvre le profil (Uriel, 21/12). */}
            <button
              type="button"
              className={styles.ouvrir}
              aria-label={`Ouvrir ${n.sujet ?? 'le lieu'}`}
              onClick={() => void navigate(`/campement/lieu/${n.lieu ?? ''}`)}
            />
            {n.images[0] && (
              <img className={styles.photo} src={aLaTaille(n.images[0], 580)} alt="" />
            )}
            {/* Le sceau du type comme sur la carte : son icône claire sur un disque de sa couleur
                (Uriel, 22/12). */}
            <small className={[styles.surtitre, styles.surtitreLieu].join(' ')}>
              <i
                className={styles.sceauType}
                style={{
                  '--icone': `url("${n.type?.icone ?? lieu}")`,
                  ...(n.type?.couleur && { '--type': n.type.couleur }),
                }}
              />
              {n.type ? `Nouveau : ${n.type.nom}` : 'Nouveau lieu'}
              {ici && n.position && (
                <span className={styles.distance}>
                  {formatDistance(distanceKm(ici, n.position))}
                </span>
              )}
            </small>
            <b className={styles.titreLieu}>{n.sujet}</b>
            <span className={styles.signature}>
              <Link className={styles.auteurLieu} to={`/campement/explorateur/${n.qui.id}`}>
                <Avatar url={n.qui.avatar} nom={n.qui.nom} taille="mini" />
                <b>{n.qui.nom}</b>
              </Link>
              {ilYA(n.quand)}
            </span>
          </div>
          <Gestes qui={n.qui} lieu={n.lieu}>
            <ReagirALaNouvelle nouvelle={n} />
          </Gestes>
        </>
      )
    case 'lieux':
      return (
        <>
          <div className={styles.hautFait}>
            <i className={styles.coupe} style={{ '--icone': `url("${coupe}")` }} />
            <b className={styles.titreHautFait}>
              {n.nombre?.toLocaleString('fr')} lieux découverts
            </b>
            <span className={styles.signature}>
              <Avatar url={n.qui.avatar} nom={n.qui.nom} taille="mini" />
              {n.qui.nom}, {ilYA(n.quand)}
            </span>
            {n.sujet && (
              <p className={styles.phrase}>
                Jusqu’à {/* Le lieu du palier s'ouvre, par curiosité (Uriel, 22/12, mig 664). */}
                {n.lieu ? (
                  <Link className={styles.lieuDuPalier} to={`/campement/lieu/${n.lieu}`}>
                    {n.sujet}
                  </Link>
                ) : (
                  <b>{n.sujet}</b>
                )}
              </p>
            )}
          </div>
          <Gestes qui={n.qui}>
            <ReagirALaNouvelle nouvelle={n} />
          </Gestes>
        </>
      )
    case 'fragment':
      return (
        <>
          <div className={styles.porteurNeuf}>
            <Avatar url={n.qui.avatar} nom={n.qui.nom} taille="grand" />
            <b className={styles.titrePorteur}>{n.qui.nom}</b>
            {n.sujet && <small className={styles.collection}>Nouveau Porteur de {n.sujet}</small>}
            {n.nombre !== null && <span className={styles.numero}>Porteur n° {n.nombre}</span>}
          </div>
          <button
            type="button"
            className={styles.bienvenue}
            onClick={() => {
              ouvrirLeTchat(n.qui.id)
            }}
          >
            Souhaiter la bienvenue
          </button>
        </>
      )
    case 'decouvertes':
      return null // lues au feu
  }
}

function CarteRecit({ recit: r }: { recit: Recit }) {
  const [, setAdresse] = useSearchParams()
  const { reagir } = useGestesDuRecit(r.id)
  const ouvrir = () => {
    setAdresse({ recit: r.id })
  }
  const photo = r.photos[0]
  const surtitre = (
    <span className={styles.qui}>
      <Avatar url={r.auteur.avatar} nom={r.auteur.nom} taille="petit" />
      <span>
        Nouveau récit <em className={styles.auteur}>de {r.auteur.nom}</em>
      </span>
    </span>
  )
  return (
    <>
      {photo ? (
        <button type="button" className={styles.photoNeuve} onClick={ouvrir}>
          <img className={styles.tirage} src={aLaTaille(photo, 480)} alt="" />
          {surtitre}
          <b className={styles.titreRecit}>{r.titre}</b>
        </button>
      ) : (
        <button type="button" className={styles.recitNeuf} onClick={ouvrir}>
          <i className={styles.dos} aria-hidden="true">
            <i className={styles.nerf} />
            <i className={styles.nerf} />
            <i className={styles.nerf} />
            <i className={styles.nerf} />
          </i>
          {surtitre}
          <b className={styles.titreReliure}>{r.titre}</b>
          {r.texte && <p className={styles.debut}>{r.texte}</p>}
        </button>
      )}
      <Gestes qui={r.auteur} recit={r.id}>
        <PastilleEmotions
          emotions={r.emotions}
          nom={r.auteur.nom}
          {...(!r.moi && { onChoisir: reagir })}
        />
      </Gestes>
    </>
  )
}

// La quête de la marque : sa photo comme un récit, sinon l'emblème comme un nouveau Porteur. Pas
// d'émotions : on y répond en la relevant.
function CarteQuete({ quete: q, onOuvrir }: { quete: Quete; onOuvrir: () => void }) {
  const surtitre = (
    <span className={styles.qui}>
      <img className={styles.emblemeQuete} src={embleme} alt="" />
      <span>Nouvelle quête</span>
    </span>
  )
  return q.photo ? (
    <button type="button" className={styles.photoNeuve} onClick={onOuvrir}>
      <img className={styles.tirage} src={aLaTaille(q.photo, 480)} alt="" />
      {surtitre}
      <b className={styles.titreRecit}>{q.titre}</b>
    </button>
  ) : (
    <button type="button" className={styles.queteNeuve} onClick={onOuvrir}>
      <img className={styles.sceau} src={embleme} alt="" />
      <small className={styles.collection}>Nouvelle quête</small>
      <b className={styles.titrePorteur}>{q.titre}</b>
    </button>
  )
}

// Une annonce de la marque : sa couverture comme un récit, sinon l'emblème. Elle ouvre la tente.
function CarteAnnonce({
  annonce: a,
  onOuvrir,
}: {
  annonce: AnnonceDeLaMarque
  onOuvrir: () => void
}) {
  const surtitre =
    a.sorte === 'direction'
      ? 'Un nouveau cap'
      : a.sorte === 'app'
        ? 'Nouveau dans l’appli'
        : 'Runes de Chêne'
  return a.image ? (
    <button type="button" className={styles.photoNeuve} onClick={onOuvrir}>
      <img className={styles.tirage} src={aLaTaille(a.image, 480)} alt="" />
      <span className={styles.qui}>
        <img className={styles.emblemeQuete} src={embleme} alt="" />
        <span>{surtitre}</span>
      </span>
      <b className={styles.titreRecit}>{a.titre}</b>
    </button>
  ) : (
    <button type="button" className={styles.queteNeuve} onClick={onOuvrir}>
      <img className={styles.sceau} src={embleme} alt="" />
      <small className={styles.collection}>{surtitre}</small>
      <b className={styles.titrePorteur}>{a.titre}</b>
    </button>
  )
}

// Écrire : sur un lieu, dans son carnet de passage ; sur un récit, dans ses commentaires (là où le
// mot reste) ; ailleurs, au Registre.
function Gestes({
  qui,
  lieu,
  recit,
  children,
}: {
  qui: { id: string; nom: string }
  lieu?: string | null
  recit?: string
  children: React.ReactNode
}) {
  const [, setAdresse] = useSearchParams()
  const ouvrirLeTchat = useOuvrirLeTchat()
  const navigate = useNavigate()
  return (
    <div className={styles.gestes}>
      <button
        type="button"
        className={styles.ecrire}
        aria-label={
          lieu
            ? 'Le carnet de passage du lieu'
            : recit
              ? 'Les commentaires du récit'
              : `Écrire à ${qui.nom}`
        }
        onClick={() => {
          if (lieu) void navigate(`/campement/lieu/${lieu}/carnet`)
          else if (recit) setAdresse({ recit, mots: '1' })
          else ouvrirLeTchat(REGISTRE, qui.id)
        }}
      >
        <img src={ecrire} alt="" />
      </button>
      {children}
    </div>
  )
}
