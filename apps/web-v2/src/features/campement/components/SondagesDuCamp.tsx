/**
 * QUOI     — « Les sondages » de la page du camp (maquette du 18/12) : ceux de la semaine en cartes
 *            qu'on fait défiler, chacune sur sa photo (sinon l'image du camp) ; « Officiel » quand l'équipe le
 *            signe Runes de Chêne. Une carte ouvre son récit, où l'on vote.
 * POURQUOI — un sondage vit seul ou dans un récit ; ici, on les retrouve d'un coup d'œil. La rubrique
 *            reste là même vide : c'est par elle qu'on lance le sien.
 */
import { Link } from 'react-router'
import feu from '@/assets/ui/entree-campement.webp'
import sectionNouvelles from '@/assets/ui/section-nouvelles.png'
import { aLaTaille } from '@/shared/lib/image'
import { Avatar } from '@/shared/ui/Avatar'
import type { Recit, Sondage } from '../api/lireCampement'
import { signataire } from '../lib/signataire'
import { jusquA } from '../lib/sondage'
import { PARTAGER } from './Camp'
import camp from './Camp.module.css'
import styles from './SondagesDuCamp.module.css'

const LARGEUR = 250 // celle d'une carte (SondagesDuCamp.module.css)

export function SondagesDuCamp({
  recits,
  onOuvrir,
}: {
  recits: Recit[]
  onOuvrir: (rang: number) => void
}) {
  return (
    <section aria-label="Les sondages">
      <div className={camp.entete}>
        <h2 className={camp.rubrique}>
          <img className={camp.rubriqueImage} src={sectionNouvelles} alt="" />
          Les sondages
        </h2>
        <Link to={`${PARTAGER}?sondage`} className={camp.lien}>
          Lancer le tien
        </Link>
      </div>
      {recits.some((r) => r.sondage) ? (
        <ul className={styles.cartes}>
          {recits.map(
            (r, rang) =>
              r.sondage && (
                <li key={r.id}>
                  <Carte
                    recit={r}
                    sondage={r.sondage}
                    onOuvrir={() => {
                      onOuvrir(rang)
                    }}
                  />
                </li>
              ),
          )}
        </ul>
      ) : (
        <p className={camp.vide}>Personne n’a encore posé de question cette semaine.</p>
      )}
    </section>
  )
}

function Carte({
  recit: r,
  sondage: s,
  onOuvrir,
}: {
  recit: Recit
  sondage: Sondage
  onOuvrir: () => void
}) {
  const qui = signataire(r)
  const aVote = s.monVote !== null
  return (
    <button
      type="button"
      className={styles.carte}
      aria-label={`Ouvrir le sondage : ${s.question}`}
      onClick={onOuvrir}
    >
      <img
        className={styles.fond}
        src={aLaTaille(r.photos[0] ?? feu, LARGEUR)}
        alt=""
        loading="lazy"
      />
      <span className={styles.qui}>
        <Avatar url={qui.avatar} nom={qui.nom} taille="mini" />
        <span className={styles.auteur}>{qui.nom}</span>
        {s.officiel && <span className={styles.badge}>Officiel</span>}
      </span>
      <span className={styles.question}>{s.question}</span>
      <span className={styles.resume}>
        {aVote
          ? `Tu as voté · ${String(s.votants)} voix`
          : `${String(s.votants)} voix · ${jusquA(r.quand)}`}
        <span className={styles.appel}>{aVote || r.moi ? 'Voir' : 'Voter'}</span>
      </span>
    </button>
  )
}
