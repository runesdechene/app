/**
 * QUOI     — « La vie du camp » (maquette du 20/12) : un seul fil, rangé par jour, où se mêlent les
 *            lieux ajoutés, les découvertes, les nouveaux Porteurs et les paliers. En tête, les
 *            sondages : on vote sur place, et ils y restent leurs sept jours, comme un récit. Un
 *            toucher applaudit, un appui long choisit une autre émotion.
 * POURQUOI — Uriel, 20/12 : ce qu'on vient voir au camp, c'est l'activité de la plateforme. Les
 *            photos portent ce qui donne envie (un lieu, un sondage), le reste tient en une ligne.
 */
import { useState, type ReactNode } from 'react'
import { Link } from 'react-router'
import feu from '@/assets/ui/entree-campement.webp'
import etendard from '@/assets/ui/etendard.png'
import feuilleDeChene from '@/assets/ui/feuille-de-chene.svg'
import lieu from '@/assets/ui/lieu.svg'
import carte from '@/assets/ui/onglet-carte.svg'
import { ilYA } from '@/shared/lib/ilYA'
import { aLaTaille } from '@/shared/lib/image'
import { Avatar } from '@/shared/ui/Avatar'
import type { Nouvelle } from '../api/lireCamp'
import type { Recit, Sondage as LeSondage } from '../api/lireCampement'
import { useGestesDuRecit } from '../hooks/useCampement'
import { parJour, type Ligne } from '../lib/fil'
import { signataire } from '../lib/signataire'
import { jusquA } from '../lib/sondage'
import { ReagirALaNouvelle } from './ReagirALaNouvelle'
import { Sondage } from './Sondage'
import camp from './Camp.module.css'
import styles from './VieDuCamp.module.css'

const D_ABORD = 8
const LARGEUR_CARTE = 400

export function VieDuCamp({
  lignes,
  onOuvrir,
}: {
  lignes: Ligne[]
  onOuvrir: (recit: Recit) => void
}) {
  const [tout, setTout] = useState(false)
  const sondages = lignes.filter((l) => l.genre === 'sondage')
  const nouvelles = lignes.filter((l) => l.genre === 'nouvelle')
  const jours = parJour(tout ? nouvelles : nouvelles.slice(0, D_ABORD))
  if (sondages.length > 0) jours.unshift({ jour: 'Sondages en cours', lignes: sondages })
  return (
    <section aria-label="La vie du camp">
      <h2 className={camp.rubrique}>
        <img className={camp.rubriqueImage} src={etendard} alt="" />
        La vie du camp
      </h2>
      {lignes.length === 0 && <p className={camp.vide}>Rien d’autre cette semaine.</p>}
      {jours.map(({ jour, lignes: duJour }) => (
        <div key={jour} className={styles.jour}>
          <h3 className={styles.nomDuJour}>{jour}</h3>
          <ul className={styles.fil}>
            {duJour.map((l) => (
              <li key={l.cle} className={styles.element}>
                {l.genre === 'sondage' ? (
                  <CarteSondage recit={l.recit} sondage={l.sondage} onOuvrir={onOuvrir} />
                ) : (
                  <UneNouvelle nouvelle={l.nouvelle} />
                )}
              </li>
            ))}
          </ul>
        </div>
      ))}
      {!tout && nouvelles.length > D_ABORD && (
        <button
          type="button"
          className={styles.tout}
          onClick={() => {
            setTout(true)
          }}
        >
          Voir toute l’activité
        </button>
      )}
    </section>
  )
}

function UneNouvelle({ nouvelle: n }: { nouvelle: Nouvelle }) {
  switch (n.genre) {
    case 'ajout':
      return n.images[0] ? (
        <CarteLieu nouvelle={n} photo={n.images[0]} />
      ) : (
        <Phrase nouvelle={n} icone={lieu}>
          a ajouté{' '}
          <Link className={styles.sujet} to={adresseDuLieu(n)}>
            {n.sujet}
          </Link>
        </Phrase>
      )
    case 'fragment':
      return <NouveauPorteur nouvelle={n} />
    case 'lieux':
      return (
        <Phrase nouvelle={n} icone={lieu}>
          a découvert son {n.nombre}ᵉ lieu, <span className={styles.sujet}>{n.sujet}</span>
        </Phrase>
      )
    case 'decouvertes':
      return (
        <Phrase nouvelle={n} icone={carte}>
          a découvert <span className={styles.sujet}>{n.nombre} lieux</span>
        </Phrase>
      )
  }
}

const adresseDuLieu = (n: Nouvelle) => `/campement/lieu/${n.lieu ?? ''}`

function Qui({ nouvelle: n }: { nouvelle: Nouvelle }) {
  return (
    <Link className={styles.qui} to={`/campement/explorateur/${n.qui.id}`}>
      {n.qui.nom}
    </Link>
  )
}

function Phrase({
  nouvelle: n,
  icone,
  children,
}: {
  nouvelle: Nouvelle
  icone: string
  children: ReactNode
}) {
  const enPlus = (n.nombre ?? 0) - n.images.length
  return (
    <div className={styles.phrase}>
      <span className={styles.picto} style={{ '--icone': `url("${icone}")` }} />
      <Avatar url={n.qui.avatar} nom={n.qui.nom} taille="mini" />
      <p className={styles.texte}>
        <Qui nouvelle={n} /> {children}
        <span className={styles.quand}>{ilYA(n.quand)}</span>
      </p>
      <ReagirALaNouvelle nouvelle={n} />
      {n.images.length > 0 && (
        <div className={styles.vignettes}>
          {n.images.map((url) => (
            <img key={url} src={aLaTaille(url, 62)} alt="" loading="lazy" />
          ))}
          {enPlus > 0 && <span className={styles.enPlus}>+{enPlus}</span>}
        </div>
      )}
    </div>
  )
}

function CarteLieu({ nouvelle: n, photo }: { nouvelle: Nouvelle; photo: string }) {
  return (
    <article className={styles.carte} data-genre="lieu">
      <img className={styles.fond} src={aLaTaille(photo, LARGEUR_CARTE)} alt="" loading="lazy" />
      <span className={styles.badge}>Nouveau lieu</span>
      {/* Le lien couvre la carte ; la pastille reste au-dessus. */}
      <h4 className={styles.titre}>
        <Link className={styles.lien} to={adresseDuLieu(n)}>
          {n.sujet}
        </Link>
      </h4>
      <div className={styles.signature}>
        <Avatar url={n.qui.avatar} nom={n.qui.nom} taille="mini" />
        <span className={styles.auteur}>
          {[n.qui.nom, n.region, ilYA(n.quand)].filter(Boolean).join(' · ')}
        </span>
        <ReagirALaNouvelle nouvelle={n} />
      </div>
    </article>
  )
}

function NouveauPorteur({ nouvelle: n }: { nouvelle: Nouvelle }) {
  return (
    <article className={styles.porteur}>
      <span className={styles.portrait}>
        <Avatar url={n.qui.avatar} nom={n.qui.nom} taille="moyen" />
        <span className={styles.cire} style={{ '--icone': `url("${feuilleDeChene}")` }} />
      </span>
      <div className={styles.accueil}>
        <h4 className={styles.titre}>
          <Qui nouvelle={n} /> rejoint les Porteurs
        </h4>
        <p className={styles.fragment}>{n.sujet}, son premier Fragment</p>
      </div>
      <ReagirALaNouvelle nouvelle={n} />
    </article>
  )
}

function CarteSondage({
  recit: r,
  sondage: s,
  onOuvrir,
}: {
  recit: Recit
  sondage: LeSondage
  onOuvrir: (recit: Recit) => void
}) {
  const { voter } = useGestesDuRecit(r.id)
  const qui = signataire(r)
  return (
    <article className={styles.carte} data-genre="sondage">
      <img
        className={styles.fond}
        src={aLaTaille(r.photos[0] ?? feu, LARGEUR_CARTE)}
        alt=""
        loading="lazy"
      />
      <div className={styles.signature}>
        <Avatar url={qui.avatar} nom={qui.nom} taille="mini" />
        <span className={styles.auteur}>{qui.nom}</span>
        <span className={styles.badge}>{s.officiel ? 'Sondage officiel' : 'Sondage'}</span>
      </div>
      <h4 className={styles.titre}>
        <button
          type="button"
          className={styles.question}
          aria-label={`Ouvrir le sondage : ${s.question}`}
          onClick={() => {
            onOuvrir(r)
          }}
        >
          {s.question}
        </button>
      </h4>
      <Sondage sondage={s} onVoter={voter} />
      <p className={styles.reste}>
        {s.voix === null && `${String(s.votants)} voix · `}
        {jusquA(r.quand)}
      </p>
    </article>
  )
}
