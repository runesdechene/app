/**
 * QUOI     — le portrait rond d'un Explorateur : sa photo, ou son avatar par défaut (« lui », « elle »
 *            ou le corbeau, sur la couleur de sa première lettre, sans bordure — Uriel, 20/12).
 * POURQUOI — beaucoup n'ont pas de photo ; un dessin de la marque vaut mieux qu'un vide.
 *            Trois tailles : « mini » (auteur d'un lieu), « petit » (menu, listes), « grand »
 *            (120 px : le même portrait sur le profil et dans Modifier mon profil, Uriel 27/09).
 */
import corbeau from '@/assets/ui/avatar-corbeau.webp'
import elle from '@/assets/ui/avatar-elle.webp'
import lui from '@/assets/ui/avatar-lui.webp'
import { fondDe, motifDe } from '@/shared/lib/avatarParDefaut'
import { aLaTaille } from '@/shared/lib/image'
import styles from './Avatar.module.css'

// La largeur affichée de chaque format (Avatar.module.css) : l'image arrive à cette taille.
const PIXELS = { mini: 22, petit: 36, moyen: 52, grand: 120 } as const

const DESSINS = { lui, elle, corbeau }

export function Avatar({
  url,
  nom,
  taille,
}: {
  url: string | null
  nom: string
  taille: 'mini' | 'petit' | 'moyen' | 'grand'
}) {
  const className = [styles.avatar, styles[taille]].join(' ')
  if (url) {
    return (
      <img
        className={className}
        src={aLaTaille(url, PIXELS[taille])}
        alt={nom}
        loading="lazy"
        decoding="async"
      />
    )
  }
  return (
    <span
      className={className}
      role="img"
      aria-label={nom}
      data-defaut={fondDe(nom)}
      style={{ '--avatar': `url("${DESSINS[motifDe(nom)]}")` }}
    />
  )
}
