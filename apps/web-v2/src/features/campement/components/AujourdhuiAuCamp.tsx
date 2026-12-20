/**
 * QUOI     — « Aujourd'hui au camp », la feuille qu'ouvre le feu : ce qui s'est passé depuis minuit,
 *            une ligne par geste (un portrait, un nom, une phrase).
 * POURQUOI — le feu montre la journée ; son second onglet, le Panthéon, ceux qui portent.
 */
import { useState } from 'react'
import { Avatar } from '@/shared/ui/Avatar'
import { Feuille } from '@/shared/ui/Feuille'
import { Segments } from '@/shared/ui/Segments'
import type { Nouvelle } from '../api/lireCamp'
import { Pantheon } from './Pantheon'
import styles from './AujourdhuiAuCamp.module.css'

const ONGLETS = [
  { id: 'jour', libelle: 'Aujourd’hui' },
  { id: 'pantheon', libelle: 'Panthéon' },
] as const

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
  const [onglet, setOnglet] = useState<'jour' | 'pantheon'>('jour')
  return (
    <Feuille titre="Aujourd’hui au camp" onFermer={onFermer}>
      <div className={styles.onglets}>
        <Segments libelle="Le feu" options={ONGLETS} valeur={onglet} onChange={setOnglet} />
      </div>
      {/* Sous les onglets, la suite défile : la feuille garde sa hauteur. */}
      <div className={styles.suite}>
        {onglet === 'pantheon' ? (
          <Pantheon />
        ) : duJour.length === 0 ? (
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
      </div>
    </Feuille>
  )
}
