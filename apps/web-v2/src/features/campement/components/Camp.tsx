/**
 * QUOI     — la page « Le camp » (maquette du 20/12) : en tête la une (une photo, qui est là, la
 *            nouvelle du moment) ; sur parchemin, les récits de la semaine, trois chiffres, « La vie
 *            du camp » et « Créer un récit ».
 * POURQUOI — on vient voir l'activité de la plateforme (Uriel, 20/12) ; d'ici on ouvre les récits.
 * ATTENTION — `onRevoir` ouvre un récit (son rang dans `recits`). Sur ordinateur, le
 *            camp prend la place de la carte : `entete` porte alors le titre dans la une.
 */
import type { ReactNode } from 'react'
import { Link } from 'react-router'
import ajouter from '@/assets/ui/ajouter.svg'
import feuilleDeChene from '@/assets/ui/feuille-de-chene.svg'
import lieu from '@/assets/ui/lieu.svg'
import carte from '@/assets/ui/onglet-carte.svg'
import sectionChemins from '@/assets/ui/section-chemins.svg'
import { aLaTaille } from '@/shared/lib/image'
import type { Recit } from '../api/lireCampement'
import { useCamp } from '../hooks/useCamp'
import { laUne, lignesDuFil } from '../lib/fil'
import { recitVu } from '../lib/recitsVus'
import { signataire } from '../lib/signataire'
import { Une } from './Une'
import { VieDuCamp } from './VieDuCamp'
import styles from './Camp.module.css'

export const PARTAGER = '/campement/partager'
export const TOUS_LES_RECITS = '/campement/recits'

const JOUR = 24 * 60 * 60 * 1000

export function Camp({
  recits,
  onRevoir,
  entete,
}: {
  recits: Recit[]
  onRevoir: (rang: number) => void
  entete?: ReactNode
}) {
  const camp = useCamp()
  const lignes = lignesDuFil(camp?.nouvelles ?? [], recits)
  const une = laUne(lignes)
  const ouvrir = (recit: Recit) => {
    onRevoir(recits.indexOf(recit))
  }

  return (
    <article className={styles.camp} aria-label="Le camp">
      <Une une={une} entete={entete} onOuvrir={ouvrir} />

      <div className={styles.parchemin}>
        <section aria-label="Les récits de la semaine">
          <div className={styles.entete}>
            <h2 className={styles.rubrique}>
              <img className={styles.rubriqueImage} src={sectionChemins} alt="" />
              Les récits de la semaine
            </h2>
            <Link to={TOUS_LES_RECITS} className={styles.lien}>
              Tous les récits
            </Link>
          </div>
          {recits.some((r) => !r.seul) ? (
            <ul className={styles.ronds}>
              {recits.map((r, rang) => {
                if (r.seul) return null // un sondage seul a sa carte dans le fil
                // Sans photo ni vidéo, le rond montre qui raconte (Uriel, 16/12).
                const qui = signataire(r)
                const image = r.photos[0] ?? (r.video ? null : qui.avatar)
                return (
                  <li key={r.id}>
                    <button
                      type="button"
                      className={styles.rondRecit}
                      aria-label={`Revoir le récit de ${qui.nom} : ${r.titre}`}
                      onClick={() => {
                        onRevoir(rang)
                      }}
                    >
                      <span
                        className={styles.vignette}
                        data-nouveau={recitVu(r.id) ? undefined : true}
                        data-genre={image ? 'photo' : r.voix ? 'voix' : 'texte'}
                        style={image ? { '--photo': `url("${aLaTaille(image, 240)}")` } : {}}
                      >
                        <span className={styles.titreRecit}>{r.titre}</span>
                      </span>
                      <span className={styles.auteurRond}>
                        {qui.nom}
                        <span className={styles.reste}>encore {resteJours(r.quand)} j</span>
                      </span>
                    </button>
                  </li>
                )
              })}
            </ul>
          ) : (
            <p className={styles.vide}>Personne n’a encore raconté cette semaine.</p>
          )}
        </section>

        {camp && (
          <ul className={styles.chiffres} aria-label="Cette semaine">
            <Chiffre icone={lieu} nombre={camp.chiffres.lieux} nom="nouveaux lieux" />
            <Chiffre icone={carte} nombre={camp.chiffres.decouvertes} nom="découvertes" />
            <Chiffre
              icone={feuilleDeChene}
              nombre={camp.chiffres.porteurs}
              nom="nouveaux Porteurs"
            />
          </ul>
        )}

        {/* La une ne se répète pas dans le fil. */}
        {camp && <VieDuCamp lignes={lignes.filter((l) => l !== une)} onOuvrir={ouvrir} />}

        <Link to={PARTAGER} className={styles.partager}>
          <span className={styles.plus} style={{ '--icone': `url("${ajouter}")` }} />
          Créer un récit
        </Link>
      </div>
    </article>
  )
}

function Chiffre({ icone, nombre, nom }: { icone: string; nombre: number; nom: string }) {
  return (
    <li className={styles.chiffre}>
      <span className={styles.medaillon} style={{ '--icone': `url("${icone}")` }} />
      <span className={styles.nombre}>{nombre}</span>
      {nom}
    </li>
  )
}

// Un récit vit 7 jours au camp : combien lui en reste-t-il ?
function resteJours(quand: string) {
  return Math.max(1, 7 - Math.floor((Date.now() - new Date(quand).getTime()) / JOUR))
}
