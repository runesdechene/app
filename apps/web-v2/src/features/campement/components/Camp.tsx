/**
 * QUOI     — la page « Le camp » (maquette du camp, 14/12) : en tête marron, le coin
 *            du feu et ma place ; sur parchemin, les récits de la semaine, trois chiffres, les
 *            sondages, les hauts faits, « Créer un récit » et « Tous les récits ».
 * POURQUOI — la vie du camp, d'où l'on ouvre les récits.
 * ATTENTION — `onRevoir` ouvre un récit (son rang dans `recits`). Sur ordinateur, le
 *            camp prend la place de la carte : `entete` porte alors le titre dans la bande marron.
 */
import type { ReactNode } from 'react'
import { Link } from 'react-router'
import ajouter from '@/assets/ui/ajouter.svg'
import applaudir from '@/assets/ui/applaudir.svg'
import feuilleDeChene from '@/assets/ui/feuille-de-chene.svg'
import plume from '@/assets/ui/plume.svg'
import sectionChemins from '@/assets/ui/section-chemins.svg'
import { useMoi } from '@/shared/hooks/useMoi'
import { aLaTaille } from '@/shared/lib/image'
import type { Recit } from '../api/lireCampement'
import { useCamp, useGestesDuCamp } from '../hooks/useCamp'
import { CoinDuFeu } from './CoinDuFeu'
import { recitVu } from '../lib/recitsVus'
import { signataire } from '../lib/signataire'
import { HautsFaits } from './HautsFaits'
import { MotAuCamp } from './MotAuCamp'
import { SondagesDuCamp } from './SondagesDuCamp'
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
  const { camp } = useCamp()
  const { reagirAuFait } = useGestesDuCamp()
  const moi = useMoi()?.id
  const ouvert = camp && !camp.bientot ? camp : null

  return (
    <article className={styles.camp} aria-label="Le camp">
      <div className={styles.tete}>
        {entete}
        {ouvert ? (
          <>
            <CoinDuFeu
              coin={ouvert.coin}
              auCoin={ouvert.auCoin}
              moi={moi}
              ajouter={<MotAuCamp monMot={ouvert.monMot} />}
            />
          </>
        ) : (
          <p className={styles.surtitre}>Au coin du feu</p>
        )}
      </div>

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
                if (r.seul) return null // un sondage seul a sa carte plus bas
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

        {ouvert && (
          <ul className={styles.chiffres} aria-label="Cette semaine">
            <Chiffre icone={plume} nombre={ouvert.chiffres.recits} nom="récits" />
            <Chiffre icone={applaudir} nombre={ouvert.chiffres.emotions} nom="émotions" />
            <Chiffre
              icone={feuilleDeChene}
              nombre={ouvert.chiffres.nouveaux}
              nom="nouveaux Porteurs"
            />
          </ul>
        )}

        <SondagesDuCamp recits={recits} onOuvrir={onRevoir} />
        {ouvert && <HautsFaits faits={ouvert.hautsFaits} moi={moi} onReagir={reagirAuFait} />}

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
