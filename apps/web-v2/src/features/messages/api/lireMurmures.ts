/**
 * QUOI     — la forme des Murmures lus depuis la migration 372 : la liste des correspondants,
 *            une conversation, l'en-tête d'un correspondant. Un murmure retiré n'a plus
 *            de texte (`null`), un murmure modifié le dit (migration 502). Un murmure né d'un mot du
 *            camp le cite (`cite`, migration 622).
 * POURQUOI — rien n'est supposé : chaque champ est prouvé.
 */
import { booleen, chaine, liste, nombre, objet, ouNull } from '@/shared/lib/lire'

export type Personne = { id: string; nom: string; avatar: string | null }
export type Fil = {
  avec: Personne
  dernier: { texte: string | null; quand: string; deMoi: boolean }
  nonLus: number
}
export type Murmure = {
  id: number
  texte: string | null // null : retiré par son auteur
  modifie: boolean
  quand: string
  deMoi: boolean
  luLe: string | null
  cite: { texte: string | null; voix: string | null } | null
}
export type Correspondant = Personne & { derniereConnexion: string | null; region: string | null }

function lirePersonne(v: unknown): Personne {
  const p = objet(v)
  return { id: chaine(p.id), nom: chaine(p.nom), avatar: ouNull(chaine)(p.avatar) }
}

export const lireFils = liste((v): Fil => {
  const f = objet(v)
  const d = objet(f.dernier)
  return {
    avec: lirePersonne(f.avec),
    dernier: { texte: ouNull(chaine)(d.texte), quand: chaine(d.quand), deMoi: booleen(d.deMoi) },
    nonLus: nombre(f.nonLus),
  }
})

export const lireConversation = liste((v): Murmure => {
  const m = objet(v)
  return {
    id: nombre(m.id),
    texte: ouNull(chaine)(m.texte),
    modifie: m.modifie === true, // absent avant la migration 502
    quand: chaine(m.quand),
    deMoi: booleen(m.deMoi),
    luLe: ouNull(chaine)(m.luLe),
    cite: m.cite == null ? null : lireCite(m.cite),
  }
})

function lireCite(v: unknown) {
  const c = objet(v)
  return { texte: ouNull(chaine)(c.texte), voix: ouNull(chaine)(c.voix) }
}

export function lireCorrespondant(json: unknown): Correspondant | null {
  if (json === null) return null
  const c = objet(json)
  return {
    ...lirePersonne(c),
    derniereConnexion: ouNull(chaine)(c.derniereConnexion),
    region: ouNull(chaine)(c.region),
  }
}
