/**
 * QUOI     — « Aperçu » d'Écho : combien d'abonnés, la part de rebonds de la dernière lettre, et les dernières
 *            lettres parties. Tiré des listes et des envois du Hub : rien n'est copié.
 * POURQUOI — les réponses et les ventes par lettre s'ajouteront ici quand elles existeront ; on ne montre
 *            pas un chiffre qu'on n'a pas.
 */
import { useQuery } from '@tanstack/react-query'
import { lireLettres, lireListes } from '../api/apercu'
import { resumer } from '../lib/apercu'
import styles from './Apercu.module.css'
import { PageEcho } from './PageEcho'

const nombre = new Intl.NumberFormat('fr-FR')
const pourcent = new Intl.NumberFormat('fr-FR', { style: 'percent', maximumFractionDigits: 1 })
const jour = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long', timeZone: 'Europe/Paris' })

export function Apercu() {
  const listes = useQuery({ queryKey: ['echo-listes'], queryFn: lireListes })
  const lettres = useQuery({ queryKey: ['echo-lettres'], queryFn: lireLettres })

  if (listes.isError || lettres.isError) {
    return <PageEcho titre="Aperçu"><p role="alert" className={styles.doux}>L’aperçu n’a pas pu être lu. Recharge la page.</p></PageEcho>
  }
  if (!listes.data || !lettres.data) {
    return <PageEcho titre="Aperçu"><p className={styles.doux}>Chargement…</p></PageEcho>
  }

  const { abonnes, parties, tauxDeRebonds } = resumer(listes.data, lettres.data)
  return (
    <PageEcho titre="Aperçu">
      <dl className={styles.chiffres}>
        <div className={styles.chiffre}>
          <dd>{abonnes === null ? '—' : nombre.format(abonnes)}</dd>
          <dt>abonnés</dt>
        </div>
        <div className={styles.chiffre}>
          <dd>{tauxDeRebonds === null ? '—' : pourcent.format(tauxDeRebonds)}</dd>
          <dt>rebonds, dernière lettre</dt>
        </div>
      </dl>

      <div>
        <h2 className={styles.soustitre}>Dernières lettres</h2>
        {parties.length === 0 ? (
          <p className={styles.doux}>Aucune lettre n’est encore partie.</p>
        ) : (
          <div className={styles.tableau}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th scope="col">Lettre</th>
                  <th scope="col" className={styles.nombre}>Envoyées</th>
                  <th scope="col" className={styles.nombre}>Rebonds</th>
                </tr>
              </thead>
              <tbody>
                {parties.slice(0, 5).map((e) => (
                  <tr key={e.id}>
                    <td>
                      {e.objet}
                      <span className={styles.doux}>{` · ${jour.format(new Date(e.date))}`}</span>
                    </td>
                    <td className={styles.nombre}>{nombre.format(e.envoyes)}</td>
                    <td className={styles.nombre}>{nombre.format(e.rebonds)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </PageEcho>
  )
}
