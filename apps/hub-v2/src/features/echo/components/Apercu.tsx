/**
 * QUOI     — « Aperçu » d'Écho : combien d'abonnés, la part de rebonds de la dernière lettre, et les dernières
 *            lettres parties. Tiré des listes et des envois du Hub : rien n'est copié.
 *            Les réponses à lire s'y ajoutent. Les ventes par lettre viendront quand elles se mesureront.
 * POURQUOI — on ne montre pas un chiffre qu'on n'a pas : sans réponses lisibles, « — ».
 */
import { useQuery } from '@tanstack/react-query'
import { lireLettres, lireListes } from '../api/apercu'
import { useReponses } from '../hooks/useReponses'
import { resumer } from '../lib/apercu'
import { estALire } from '../lib/reponses'
import styles from './Apercu.module.css'
import { PageEcho } from './PageEcho'
import { TableauDeLettres } from './TableauDeLettres'

const nombre = new Intl.NumberFormat('fr-FR')
const pourcent = new Intl.NumberFormat('fr-FR', { style: 'percent', maximumFractionDigits: 1 })

export function Apercu() {
  const listes = useQuery({ queryKey: ['echo-listes'], queryFn: lireListes })
  const lettres = useQuery({ queryKey: ['echo-lettres'], queryFn: lireLettres })
  const reponses = useReponses()
  const aLire = reponses.data ? reponses.data.filter(estALire).length : null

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
          {/* Tant que les réponses ne sont pas lisibles (base pas prête), pas de chiffre inventé. */}
          <dd>{aLire === null ? '—' : nombre.format(aLire)}</dd>
          <dt>réponses à lire</dt>
        </div>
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
          <TableauDeLettres lettres={parties.slice(0, 5)} />
        )}
      </div>
    </PageEcho>
  )
}
