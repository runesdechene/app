/**
 * QUOI     — le contenu de l'« Activité de la carte » (maquettes 27:2 et 275:128, spec V2 §5) :
 *            Ajoutés récemment, À explorer près de toi, les Grands Explorateurs, et Sur les chemins
 *            en dernier (lui seul s'étend, « Afficher plus »).
 * POURQUOI — l'ancien Accueil, devenu la feuille que la gélule « Activité » ouvre sous la
 *            recherche de la carte (Uriel, 02/12) : « L'Accueil, on le lit », il se nourrit presque
 *            seul de ce que fait la communauté, et seulement de ce qui touche la carte. Un lieu
 *            ouvre sa fiche, et la fiche sait d'où l'on vient. Un bloc vide ne s'affiche pas.
 */
import sectionAjoutes from '@/assets/ui/section-ajoutes.svg'
import { useGlisser } from '@/shared/hooks/useGlisser'
import { useMaPosition } from '@/shared/hooks/useMaPosition'
import { LieuCarte } from '@/shared/ui/LieuCarte'
import { useAjoutes } from '../hooks/useAccueil'
import styles from './ActiviteDeLaCarte.module.css'
import { GrandsExplorateurs } from './GrandsExplorateurs'
import { PresDeToi } from './PresDeToi'
import { SurLesChemins } from './SurLesChemins'

export function ActiviteDeLaCarte() {
  return (
    <div className={styles.accueil}>
      <Ajoutes />
      <PresDeToi />
      <GrandsExplorateurs />
      <SurLesChemins />
    </div>
  )
}

function Ajoutes() {
  const lieux = useAjoutes()
  const position = useMaPosition()
  const glisser = useGlisser()
  if (lieux.length === 0) return null
  return (
    <section className={styles.section} aria-label="Ajoutés récemment">
      <h2 className={styles.rubrique}>
        <img className={styles.icone} src={sectionAjoutes} alt="" />
        Ajoutés récemment
      </h2>
      {/* Carrousel : cadre flex > rangée flex: 1 qui défile (règle de interface.md). */}
      <div className={styles.cadre}>
        <ul ref={glisser} className={styles.rangee}>
          {lieux.map((l) => (
            <LieuCarte key={l.id} lieu={l} position={position} avecAuteur />
          ))}
        </ul>
      </div>
    </section>
  )
}
