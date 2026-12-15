/**
 * QUOI     — « Les sondages » de la page du camp (maquette du 14/12) : ceux de la semaine en cartes
 *            qu'on fait défiler ; « Officiel » quand l'équipe le lance, « Le camp » sinon. Une
 *            carte s'ouvre en feuille : on vote, les parts et un clin d'œil se dévoilent.
 * POURQUOI — les sondages vivent dans les récits ; ici, on les retrouve d'un coup d'œil.
 */
import { useState } from 'react'
import { Link } from 'react-router'
import embleme from '@/assets/ui/embleme.png'
import sectionNouvelles from '@/assets/ui/section-nouvelles.png'
import { Feuille } from '@/shared/ui/Feuille'
import type { Recit } from '../api/lireCampement'
import { useGestesDuRecit } from '../hooks/useCampement'
import { clinDOeil, jusquA, parts } from '../lib/sondage'
import { PARTAGER } from './Camp'
import camp from './Camp.module.css'
import styles from './SondagesDuCamp.module.css'

type AvecSondage = Recit & { sondage: NonNullable<Recit['sondage']> }

const aVote = (r: AvecSondage) => r.sondage.monVote !== null

export function SondagesDuCamp({ recits }: { recits: Recit[] }) {
  const sondages = recits.filter((r): r is AvecSondage => r.sondage !== null)
  const [ouvert, setOuvert] = useState<string | null>(null)
  const sondageOuvert = sondages.find((r) => r.id === ouvert)
  if (sondages.length === 0) return null
  return (
    <section aria-label="Les sondages">
      <div className={camp.entete}>
        <h2 className={camp.rubrique}>
          <img className={camp.rubriqueImage} src={sectionNouvelles} alt="" />
          Les sondages
        </h2>
        <Link to={PARTAGER} className={camp.lien}>
          Lancer le tien
        </Link>
      </div>
      <ul className={styles.cartes}>
        {sondages.map((r) => (
          <li key={r.id}>
            <button
              type="button"
              className={styles.carte}
              data-officiel={r.auteur.equipe || undefined}
              aria-label={`Ouvrir le sondage : ${r.sondage.question}`}
              onClick={() => {
                setOuvert(r.id)
              }}
            >
              <Entete recit={r} />
              <span className={styles.question}>{r.sondage.question}</span>
              <span className={styles.resume}>
                {aVote(r)
                  ? `Tu as voté · ${String(r.sondage.votants)} voix`
                  : `${String(r.sondage.votants)} voix · ${jusquA(r.quand)}`}
                <span className={styles.appel}>{aVote(r) || r.moi ? 'Voir' : 'Voter'}</span>
              </span>
            </button>
          </li>
        ))}
      </ul>
      {sondageOuvert && (
        <FeuilleSondage
          recit={sondageOuvert}
          onFermer={() => {
            setOuvert(null)
          }}
        />
      )}
    </section>
  )
}

function Entete({ recit: r }: { recit: AvecSondage }) {
  return (
    <span className={styles.qui}>
      {r.auteur.equipe ? (
        <img className={styles.embleme} src={embleme} alt="" />
      ) : (
        <span className={styles.initiale}>{r.auteur.nom.charAt(0)}</span>
      )}
      <span className={styles.auteur}>{r.auteur.nom}</span>
      <span className={styles.badge}>{r.auteur.equipe ? 'Officiel' : 'Le camp'}</span>
    </span>
  )
}

function FeuilleSondage({ recit: r, onFermer }: { recit: AvecSondage; onFermer: () => void }) {
  const { voter } = useGestesDuRecit(r.id)
  const p = parts(r.sondage.voix)
  const clin = clinDOeil(r.sondage)
  return (
    <Feuille titre={r.sondage.question} onFermer={onFermer}>
      <div className={styles.feuille} data-officiel={r.auteur.equipe || undefined}>
        <Entete recit={r} />
        <p className={styles.grandeQuestion}>{r.sondage.question}</p>
        {r.sondage.choix.map((c, i) => (
          <button
            key={i}
            type="button"
            className={styles.option}
            aria-pressed={r.sondage.monVote === i + 1}
            onClick={() => {
              voter(i + 1)
            }}
          >
            <span className={styles.part} style={{ '--part': `${String(p?.[i] ?? 0)}%` }} />
            <span className={styles.nom}>{c}</span>
            {p && <span className={styles.nom}>{p[i]} %</span>}
          </button>
        ))}
        {clin && <p className={styles.clin}>{clin}</p>}
        <p className={styles.meta}>
          {r.sondage.votants} voix · {aVote(r) ? 'la tienne compte' : 'la tienne manque'}
        </p>
      </div>
    </Feuille>
  )
}
