/**
 * QUOI     — « Lettres » d'Écho : écrire une lettre, ou voir celles qui sont parties.
 * POURQUOI — l'éditeur et la liste des envois du Hub servent déjà : on y renvoie, on ne les recopie pas.
 */
import { Link } from 'react-router'
import styles from './Lettres.module.css'
import { PageEcho } from './PageEcho'

export function Lettres() {
  return (
    <PageEcho titre="Lettres">
      <p className={styles.texte}>Tu écris tes lettres dans l’éditeur, et tu retrouves celles qui sont parties dans les envois.</p>
      <div className={styles.actions}>
        <Link to="/missives/ecrire" className={styles.principal}>Écrire une lettre</Link>
        <Link to="/missives/envois" className={styles.secondaire}>Voir les envois</Link>
      </div>
    </PageEcho>
  )
}
