/**
 * QUOI     — le tableau des lettres d'Écho : l'objet et sa date, son état, ce qui est parti, les rebonds.
 * POURQUOI — l'Aperçu (les dernières parties) et « Lettres » (toutes) montrent le même tableau.
 */
import type { Lettre } from '../api/apercu'
import styles from './TableauDeLettres.module.css'

const nombre = new Intl.NumberFormat('fr-FR')
const jour = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long', timeZone: 'Europe/Paris' })

const ETATS: Record<Lettre['statut'], string> = {
  brouillon: 'Brouillon',
  programmee: 'Programmée',
  en_cours: 'En cours',
  envoyee: 'Partie',
}

export function TableauDeLettres({ lettres }: { lettres: Lettre[] }) {
  return (
    <div className={styles.tableau}>
      <table className={styles.table}>
        <thead>
          <tr>
            <th scope="col">Lettre</th>
            <th scope="col">État</th>
            <th scope="col" className={styles.nombre}>Envoyées</th>
            <th scope="col" className={styles.nombre}>Rebonds</th>
          </tr>
        </thead>
        <tbody>
          {lettres.map((l) => (
            <tr key={l.id}>
              <td>
                {l.objet}
                <span className={styles.doux}>{` · ${jour.format(new Date(l.date))}`}</span>
              </td>
              <td>{ETATS[l.statut]}</td>
              <td className={styles.nombre}>{l.envoyes > 0 ? nombre.format(l.envoyes) : '—'}</td>
              <td className={styles.nombre}>{l.envoyes > 0 ? nombre.format(l.rebonds) : '—'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
