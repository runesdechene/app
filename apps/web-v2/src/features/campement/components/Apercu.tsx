/**
 * QUOI     — l'aperçu du partage (maquette du 14/12) : « Au coin du feu, on l'entendra ainsi » —
 *            qui raconte, ce que ça lui fait, le titre, et ce qu'on posera par-dessus.
 * POURQUOI — on voit son récit comme le camp le recevra, avant de le partager.
 */
import { Avatar } from '@/shared/ui/Avatar'
import type { AuFeu } from '../api/lireCamp'
import type { Genre } from '../lib/couche'
import type { CleEmotion } from '@/shared/lib/emotions'
import { emotionDe } from '@/shared/lib/emotions'
import styles from './Partager.module.css'

const SUITE: Record<Genre, string> = {
  Rien: '',
  'Un sondage': ' Le camp vote dessous.',
  'Une énigme': ' Les Porteurs devinent avant de lire.',
}

export function Apercu({
  moi,
  emotion,
  titre,
  genre,
}: {
  moi: AuFeu | undefined
  emotion: CleEmotion | null
  titre: string
  genre: Genre
}) {
  const nom = moi?.nom ?? 'Toi'
  const ressenti = emotionDe(emotion)?.nom
  return (
    <>
      <p className={styles.libelle}>AU COIN DU FEU, ON L’ENTENDRA AINSI</p>
      <div className={styles.apercu}>
        <Avatar url={moi?.avatar ?? null} nom={nom} taille="petit" />
        <p className={styles.bulle}>
          <strong>{nom}</strong>
          {ressenti && `, ${ressenti}`}, raconte : {titre.trim() || '…'}.{SUITE[genre]}
        </p>
      </div>
    </>
  )
}
