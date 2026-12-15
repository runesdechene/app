/**
 * QUOI     — l'en-tête du Campement : « Le Campement », qui est au coin du feu, et « Partager ».
 * POURQUOI — le même en haut du fil (téléphone) et dans la bande marron du camp (ordinateur) ;
 *            le parent le place (`className`), et dit ce que promet le bouton. Au téléphone, une
 *            bulle déborde sur le bord droit : elle ouvre le tchat du feu (`onTchat`, maquette du 15/12).
 */
import { Link } from 'react-router'
import ajouter from '@/assets/ui/ajouter.svg'
import messages from '@/assets/ui/onglet-messages.svg'
import { useCamp } from '../hooks/useCamp'
import { PARTAGER } from './Camp'
import styles from './EnTete.module.css'

export function EnTete({
  className,
  partager,
  onTchat,
}: {
  className?: string | undefined
  partager: string
  onTchat?: () => void
}) {
  const { camp } = useCamp()
  return (
    <header className={className}>
      <div className={styles.titres}>
        <h1 className={styles.titre}>Le Campement</h1>
        {camp && !camp.bientot && (
          <p className={styles.presence}>
            {camp.auCoin} au coin du feu · {camp.coin.filter((p) => p.enLigne).length} en ligne
          </p>
        )}
      </div>
      <Link to={PARTAGER} className={styles.partager}>
        <span className={styles.icone} style={{ '--icone': `url("${ajouter}")` }} />
        {partager}
      </Link>
      {onTchat && (
        <button
          type="button"
          className={styles.tchat}
          aria-label="Ouvrir le tchat du feu"
          style={{ '--icone': `url("${messages}")` }}
          onClick={onTchat}
        />
      )}
    </header>
  )
}
