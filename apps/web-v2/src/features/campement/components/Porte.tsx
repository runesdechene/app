/**
 * QUOI     — la porte du Campement, pour qui n'a pas encore de Fragment (maquette validée le
 *            14/12) : la photo du feu en pleine page sous un voile, des braises qui montent, ce
 *            qu'on y gagne, « Rejoindre la Confrérie » (la boutique) et « J'ai déjà un Fragment »
 *            (le scanner).
 * POURQUOI — on montre qu'il y a du monde au feu (des avatars floutés, leur nombre), jamais qui ni
 *            ce qui s'y raconte.
 */
import { useNavigate } from 'react-router'
import chene from '@/assets/ui/feuille-de-chene.svg'
import plume from '@/assets/ui/plume.svg'
import etoile from '@/assets/ui/etoile.svg'
import scanner from '@/assets/ui/scanner.svg'
import croix from '@/assets/ui/croix.svg'
import { aLaTaille } from '@/shared/lib/image'
import { BOUTIQUE_URL } from '@/shared/lib/boutique'
import { debloquerSon } from '@/shared/lib/son'
import styles from './Porte.module.css'

const GAINS = [
  { icone: plume, nom: 'Partager tes découvertes' },
  { icone: chene, nom: 'Voter le prochain Fragment' },
  { icone: etoile, nom: 'Couronnes et ventes privées' },
]

// Dix braises, chacune à sa place, sa taille et son rythme.
const BRAISES = Array.from({ length: 10 }, (_, i) => i)

// Ouverte depuis le camp (tranche 4), la porte devient une fenêtre : son titre parle de « plus loin ».
export function Porte({
  porteurs,
  avatars,
  onFermer,
}: {
  porteurs: number
  avatars: string[]
  onFermer?: () => void
}) {
  const navigate = useNavigate()
  return (
    <section
      className={styles.porte}
      data-fenetre={onFermer ? true : undefined}
      role={onFermer ? 'dialog' : undefined}
      aria-label={onFermer ? 'Le camp des Porteurs' : undefined}
    >
      <div className={styles.photo} />
      <div className={styles.voile} />
      {BRAISES.map((i) => (
        <span key={i} className={styles.braise} style={{ '--rang': String(i) }} />
      ))}

      {onFermer && (
        <button type="button" className={styles.fermer} aria-label="Fermer" onClick={onFermer}>
          <span className={styles.icone} style={{ '--icone': `url("${croix}")` }} />
        </button>
      )}

      <div className={styles.haut}>
        {onFermer ? (
          <>
            <h1 className={styles.titre}>
              Plus loin, c’est
              <br />
              le camp des Porteurs
            </h1>
            <p className={styles.phrase}>Ton premier Fragment t’ouvre le chemin, pour toujours.</p>
          </>
        ) : (
          <>
            <h1 className={styles.titre}>
              Une place t’attend
              <br />
              auprès du feu
            </h1>
            <p className={styles.phrase}>Ton premier Fragment t’ouvre le camp, pour toujours.</p>
          </>
        )}
        <div className={styles.feu}>
          <span className={styles.avatars}>
            {avatars.map((a) => (
              <img key={a} src={aLaTaille(a, 42)} alt="" className={styles.avatar} />
            ))}
          </span>
          <span className={styles.nombre}>
            <span className={styles.point} />
            {porteurs} Porteurs au camp
          </span>
        </div>
      </div>

      <div className={styles.bas}>
        <ul className={styles.gains}>
          {GAINS.map((g) => (
            <li key={g.nom} className={styles.gain}>
              <span className={styles.icone} style={{ '--icone': `url("${g.icone}")` }} />
              {g.nom}
            </li>
          ))}
        </ul>
        <a className={styles.rejoindre} href={BOUTIQUE_URL} target="_blank" rel="noreferrer">
          Rejoindre la Confrérie
        </a>
        <button
          type="button"
          className={styles.scanner}
          onClick={() => {
            debloquerSon() // ce toucher débloque le son du bip (Safari)
            void navigate('/scan')
          }}
        >
          <span className={styles.icone} style={{ '--icone': `url("${scanner}")` }} />
          J’ai déjà un Fragment
        </button>
      </div>
    </section>
  )
}
