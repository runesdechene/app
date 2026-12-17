/**
 * QUOI     — l'en-tête du Campement : « Le Campement », qui est au coin du feu, et « Partager ».
 * POURQUOI — le même en haut du fil (téléphone) et dans la bande marron du camp (ordinateur) ;
 *            le parent le place (`className`), et dit ce que promet le bouton. Au téléphone, une
 *            bulle déborde sur le bord droit : elle ouvre le Registre à côté du camp (`tchat`), et porte
 *            ses non-lus comme l'onglet Messages (un chiffre rouge si on m'a mentionné).
 */
import { Link } from 'react-router'
import ajouter from '@/assets/ui/ajouter.svg'
import messages from '@/assets/ui/onglet-messages.svg'
import { Pastille } from '@/shared/ui/Pastille'
import { useCamp } from '../hooks/useCamp'
import { PARTAGER } from './Camp'
import styles from './EnTete.module.css'

export function EnTete({
  className,
  partager,
  tchat,
}: {
  className?: string | undefined
  partager: string
  tchat?: { nonLus: NonLus; ouvrir: () => void }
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
      {tchat && <BulleDuTchat {...tchat} />}
    </header>
  )
}

// Les non-lus, comptés par la zone Messages (la coquille les passe) : `mentions`, ce qui m'est
// adressé (mentions et Murmures) ; `messages`, ce que la communauté a dit ; `murmures`, les
// Murmures non lus de chacun (par id).
export type NonLus = {
  messages: number
  mentions: number
  canaux: Record<string, number> // les messages ratés, canal par canal (les bulles du tchat)
  murmures: Record<string, number>
}

function BulleDuTchat({ nonLus, ouvrir }: { nonLus: NonLus; ouvrir: () => void }) {
  return (
    <button type="button" className={styles.tchat} aria-label="Ouvrir le Registre" onClick={ouvrir}>
      <span className={styles.iconeTchat} style={{ '--icone': `url("${messages}")` }} />
      <span className={styles.nonLus}>
        {/* Comme l'onglet Messages : le rouge pour moi, sinon un point si la communauté a parlé. */}
        {nonLus.mentions > 0 ? (
          <Pastille count={nonLus.mentions} />
        ) : (
          <Pastille count={nonLus.messages} discrete />
        )}
      </span>
    </button>
  )
}
