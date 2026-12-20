/**
 * QUOI     — l'en-tête du Campement sur ordinateur : « Le Campement » et « Créer un récit ».
 * POURQUOI — dans la une du camp (`CampSurPC`) ; le parent le place (`className`). Au téléphone, le
 *            camp n'a plus de titre : la goutte du Registre est dans la coquille, « Créer un récit »
 *            derrière le « + » de la barre (maquette du 20/12).
 */
import { Link } from 'react-router'
import ajouter from '@/assets/ui/ajouter.svg'
import { PARTAGER } from './Camp'
import styles from './EnTete.module.css'

export function EnTete({ className }: { className?: string | undefined }) {
  return (
    <header className={className}>
      <h1 className={styles.titre}>Le Campement</h1>
      <Link to={PARTAGER} className={styles.partager}>
        <span className={styles.icone} style={{ '--icone': `url("${ajouter}")` }} />
        Créer un récit
      </Link>
    </header>
  )
}
