/**
 * QUOI     — la une du camp (maquette du 20/12) : une photo en pleine largeur sous un voile de nuit, qui
 *            est là, et la nouvelle du moment : un sondage officiel où voter, ou le dernier lieu
 *            ajouté. Sans nouvelle, le feu et une invitation à raconter.
 * POURQUOI — on entre au camp comme on ouvre un magazine : une photo, un titre, un geste.
 * ATTENTION — tant que le camp n'est pas lu, la photo attend : sinon le feu clignoterait avant elle.
 */
import type { ReactNode } from 'react'
import { Link } from 'react-router'
import feu from '@/assets/ui/porte-campement.webp'
import { ilYA } from '@/shared/lib/ilYA'
import { aLaTaille } from '@/shared/lib/image'
import type { Recit } from '../api/lireCampement'
import { useCamp } from '../hooks/useCamp'
import type { Ligne } from '../lib/fil'
import { jusquA } from '../lib/sondage'
import { PARTAGER } from './Camp'
import { Presence } from './Presence'
import { ReagirALaNouvelle } from './ReagirALaNouvelle'
import styles from './Une.module.css'

const LARGEUR = 800 // la photo couvre toute la largeur du camp
const BRAISES = [1, 2, 3, 4, 5]

type Props = { une: Ligne | undefined; onOuvrir: (recit: Recit) => void }

export function Une({ une, onOuvrir, entete }: Props & { entete?: ReactNode }) {
  const camp = useCamp()
  const photo = (une?.genre === 'sondage' ? une.recit.photos[0] : une?.nouvelle.images[0]) ?? feu
  return (
    <header className={styles.une}>
      {camp && (
        <div
          key={photo}
          className={styles.photo}
          data-feu={photo === feu || undefined}
          style={{ '--photo': `url("${aLaTaille(photo, LARGEUR)}")` }}
        />
      )}
      <div className={styles.voile} />
      {BRAISES.map((rang) => (
        <span key={rang} className={styles.braise} style={{ '--rang': String(rang) }} />
      ))}
      {entete}
      {camp && (
        <>
          <Presence presents={camp.presents} enLigne={camp.enLigne} passes={camp.passes} />
          <div className={styles.annonce}>
            <Annonce une={une} onOuvrir={onOuvrir} />
          </div>
        </>
      )}
    </header>
  )
}

function Annonce({ une, onOuvrir }: Props) {
  if (!une) {
    return (
      <>
        <h2 className={styles.titre}>Qu’as-tu découvert ?</h2>
        <div className={styles.bas}>
          <p className={styles.phrase}>Le camp attend ton récit.</p>
          <Link to={PARTAGER} className={styles.geste}>
            Raconter
          </Link>
        </div>
      </>
    )
  }
  if (une.genre === 'sondage') {
    const { recit, sondage } = une
    return (
      <>
        <span className={styles.badge}>Nouveau sondage</span>
        <h2 className={styles.titre}>{sondage.question}</h2>
        <div className={styles.bas}>
          <p className={styles.phrase}>
            {sondage.votants} voix · {jusquA(recit.quand)}
          </p>
          <button
            type="button"
            className={styles.geste}
            onClick={() => {
              onOuvrir(recit)
            }}
          >
            Voter
          </button>
        </div>
      </>
    )
  }
  const { nouvelle: n } = une
  return (
    <>
      <div className={styles.haut}>
        <span className={styles.badge}>Nouveau lieu</span>
        <ReagirALaNouvelle nouvelle={n} />
      </div>
      <h2 className={styles.titre}>{n.sujet}</h2>
      <div className={styles.bas}>
        <p className={styles.phrase}>
          {n.region}
          <br />
          {n.qui.nom}, {ilYA(n.quand)}
        </p>
        <Link to={`/campement/lieu/${n.lieu ?? ''}`} className={styles.geste}>
          Découvrir
        </Link>
      </div>
    </>
  )
}
