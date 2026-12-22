/**
 * QUOI     — ce que la scène du camp montre : les nouvelles du carrousel, et qui a un récit de la semaine.
 * POURQUOI — une découverte se lit au feu (« Aujourd'hui au camp »), pas dans le carrousel ; un
 *            sondage seul est la question du panneau. Seule la quête de la marque y monte, posée
 *            depuis moins de sept jours : celles des membres restent au tableau (Uriel, 21/12). Une
 *            annonce de la marque (le cap, une nouveauté) y a sa carte la première semaine ; elle
 *            ouvre la tente (22/12).
 */
import lieu from '@/assets/ui/lieu.svg'
import profil from '@/assets/ui/menu-profil.svg'
import plume from '@/assets/ui/plume.svg'
import type { Nouvelle } from '../api/lireCamp'
import type { AnnonceDeLaMarque } from '../api/marque'
import type { Recit } from '../api/lireCampement'
import type { Quete } from '../api/quetes'

const SEMAINE = 7 * 24 * 60 * 60 * 1000

export type UneNouvelle = { cle: string; quand: string } & (
  { nouvelle: Nouvelle } | { recit: Recit } | { quete: Quete } | { annonce: AnnonceDeLaMarque }
)

// Les nouvelles, les récits, la quête et les annonces de la marque, le plus récent d'abord.
export function lesNouvelles(
  nouvelles: Nouvelle[],
  recits: Recit[],
  quetes: Quete[],
  annonces: AnnonceDeLaMarque[],
  maintenant = Date.now(),
): UneNouvelle[] {
  return [
    ...nouvelles
      .filter((n) => n.genre !== 'decouvertes')
      .map((n) => ({ cle: n.fait, quand: n.quand, nouvelle: n })),
    ...recits.filter((r) => !r.seul).map((r) => ({ cle: r.id, quand: r.quand, recit: r })),
    ...quetes
      .filter((q) => q.marque && maintenant - Date.parse(q.cree) < SEMAINE)
      .map((q) => ({ cle: q.id, quand: q.cree, quete: q })),
    ...annonces
      .filter((a) => maintenant - Date.parse(a.quand) < SEMAINE)
      .map((a) => ({ cle: a.id, quand: a.quand, annonce: a })),
  ].sort((a, b) => Date.parse(b.quand) - Date.parse(a.quand))
}

// Le filtre du carrousel (Uriel, 21/12) : un lieu ajouté, la vie des membres, un récit.
export const SORTES = [
  { cle: 'lieux', nom: 'Lieux', icone: lieu },
  { cle: 'communaute', nom: 'Communauté', icone: profil },
  { cle: 'recits', nom: 'Récits', icone: plume },
] as const

export type Sorte = (typeof SORTES)[number]['cle']

export function sorteDe(n: UneNouvelle): Sorte {
  if ('recit' in n) return 'recits'
  if ('quete' in n || 'annonce' in n) return 'communaute'
  return n.nouvelle.genre === 'ajout' ? 'lieux' : 'communaute'
}

// Qui a raconté depuis moins de sept jours, et son dernier récit : un anneau autour de sa tête.
export function conteurs(recits: Recit[], maintenant = Date.now()) {
  const recents = recits
    .filter((r) => maintenant - Date.parse(r.quand) < SEMAINE)
    .sort((a, b) => Date.parse(a.quand) - Date.parse(b.quand))
  return new Map(recents.map((r) => [r.auteur.id, r])) // le plus récent écrase les autres
}
