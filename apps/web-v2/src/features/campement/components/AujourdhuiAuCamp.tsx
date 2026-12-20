/**
 * QUOI     — « Aujourd'hui au camp », la feuille qu'ouvre le feu : ce qui s'est passé depuis minuit,
 *            une ligne par geste (un portrait, un nom, une phrase).
 * POURQUOI — le feu montre la journée ; le Panthéon, son second onglet, vient à la tranche 6.
 */
import { Avatar } from '@/shared/ui/Avatar'
import { Feuille } from '@/shared/ui/Feuille'
import type { Nouvelle } from '../api/lireCamp'
import styles from './AujourdhuiAuCamp.module.css'

const aujourdhui = (quand: string) => new Date(quand).toDateString() === new Date().toDateString()

function phrase(n: Nouvelle) {
  switch (n.genre) {
    case 'ajout':
      return `a ajouté ${n.sujet ?? 'un lieu'}`
    case 'decouvertes':
      return `a découvert ${String(n.nombre ?? 0)} lieux`
    case 'fragment':
      return `rejoint les Porteurs${n.sujet ? ` avec ${n.sujet}` : ''}`
    case 'lieux':
      return `a découvert son ${String(n.nombre ?? 0)}ᵉ lieu`
  }
}

export function AujourdhuiAuCamp({
  nouvelles,
  onFermer,
}: {
  nouvelles: Nouvelle[]
  onFermer: () => void
}) {
  const duJour = nouvelles.filter((n) => aujourdhui(n.quand))
  return (
    <Feuille titre="Aujourd’hui au camp" onFermer={onFermer}>
      <h2 className={styles.titre}>Aujourd’hui au camp</h2>
      {duJour.length === 0 ? (
        <p className={styles.vide}>Le feu attend ses premiers passants.</p>
      ) : (
        <ul className={styles.liste}>
          {duJour.map((n) => (
            <li key={n.fait} className={styles.ligne}>
              <Avatar url={n.qui.avatar} nom={n.qui.nom} taille="petit" />
              <p className={styles.texte}>
                <b className={styles.nom}>{n.qui.nom}</b> {phrase(n)}
              </p>
            </li>
          ))}
        </ul>
      )}
    </Feuille>
  )
}
