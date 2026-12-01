/**
 * QUOI     — « Lettres » d'Écho : toutes les lettres (brouillons, programmées, en cours, parties), et la porte
 *            pour en écrire une.
 * POURQUOI — l'éditeur et la liste détaillée des envois du Hub servent déjà : on y renvoie, on ne les recopie pas.
 */
import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router'
import { lireLettres } from '../api/apercu'
import styles from './Lettres.module.css'
import { PageEcho } from './PageEcho'
import { TableauDeLettres } from './TableauDeLettres'

export function Lettres() {
  const lettres = useQuery({ queryKey: ['echo-lettres'], queryFn: lireLettres })

  return (
    <PageEcho titre="Lettres">
      <div className={styles.actions}>
        <Link to="/missives/ecrire" className={styles.principal}>Écrire une lettre</Link>
        <Link to="/missives/envois" className={styles.secondaire}>Les envois, en détail</Link>
      </div>
      {lettres.isError && <p role="alert" className={styles.texte}>Les lettres n’ont pas pu être lues. Recharge la page.</p>}
      {lettres.isPending && <p className={styles.texte}>Chargement…</p>}
      {lettres.data?.length === 0 && <p className={styles.texte}>Aucune lettre pour l’instant.</p>}
      {lettres.data && lettres.data.length > 0 && <TableauDeLettres lettres={lettres.data} />}
    </PageEcho>
  )
}
