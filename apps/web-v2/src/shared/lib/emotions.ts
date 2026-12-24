/**
 * QUOI     — les huit ressentis d'un récit (migration 613), leur émoji et leur nom ; et les huit
 *            réactions du camp (migrations 630, 635, 675). Ce qu'un objet a
 *            reçu se lit de la même façon partout : combien de chaque, et la mienne.
 * POURQUOI — les émotions sombres ont leur place : une injustice, un saccage se racontent aussi
 *            (Uriel, 14/12). « Une émotion partout, l'applaudissement par défaut » (Uriel, 17/12) :
 *            un récit, un haut fait, un mot, un message se touchent de la même façon. La base
 *            garde la clé ; le nom s'écrit ici.
 */
import { chaine, nombre, objet, ouNull } from '@/shared/lib/lire'

export const EMOTIONS = [
  { cle: 'emerveille', emoji: '🤩', nom: 'émerveillé' },
  { cle: 'intrigue', emoji: '🤔', nom: 'intrigué' },
  { cle: 'emu', emoji: '🥹', nom: 'ému' },
  { cle: 'fier', emoji: '😌', nom: 'fier' },
  { cle: 'songeur', emoji: '💭', nom: 'songeur' },
  { cle: 'amuse', emoji: '😄', nom: 'amusé' },
  { cle: 'en_colere', emoji: '😠', nom: 'en colère' },
  { cle: 'degoute', emoji: '🤢', nom: 'dégoûté' },
] as const

export type CleEmotion = (typeof EMOTIONS)[number]['cle']

export const emotionDe = (cle: string | null) => EMOTIONS.find((e) => e.cle === cle) ?? null

// Les réactions (Uriel, 17/12, migration 635) : sa sélection, à la manière de WhatsApp. Elles ne
// sont plus les ressentis d'un récit. Tous en émoji, l'applaudissement aussi (Uriel, 17/12). Le cœur
// remplace le bisou, le songeur part (Uriel, 24/12, migration 675).
export const REACTIONS = [
  { cle: 'applaudir', emoji: '👏', nom: 'applaudir' },
  { cle: 'amuse', emoji: '😂', nom: 'mort de rire' },
  { cle: 'coeur', emoji: '❤️', nom: 'cœur' },
  { cle: 'surpris', emoji: '😮', nom: 'surpris' },
  { cle: 'triste', emoji: '😢', nom: 'triste' },
  { cle: 'emu', emoji: '🥺', nom: 'ému' },
  { cle: 'merci', emoji: '🙏', nom: 'merci' },
  { cle: 'emerveille', emoji: '🤩', nom: 'émerveillé' },
] as const

export type CleReaction = (typeof REACTIONS)[number]['cle']

export type Emotions = {
  compte: Partial<Record<CleReaction, number>>
  mienne: CleReaction | null
}

export const estReaction = (v: unknown): v is CleReaction => REACTIONS.some((r) => r.cle === v)

// Qui a réagi, et son émotion : une par personne.
export type Reacteur = { id: string; nom: string; avatar: string | null; emotion: CleReaction }

export function lireReacteur(v: unknown): Reacteur {
  const r = objet(v)
  return {
    id: chaine(r.id),
    nom: chaine(r.nom),
    avatar: ouNull(chaine)(r.avatar),
    emotion: estReaction(r.emotion) ? r.emotion : 'applaudir',
  }
}

export function lireEmotions(emotions: unknown, mienne: unknown): Emotions {
  const compte: Emotions['compte'] = {}
  for (const [cle, n] of Object.entries(objet(emotions))) {
    if (estReaction(cle)) compte[cle] = nombre(n)
  }
  return { compte, mienne: estReaction(mienne) ? mienne : null }
}

// Ma réaction change (ou part, `null`) : le compte suit, avant que la base ne le confirme.
export function choisir(e: Emotions, cle: CleReaction | null): Emotions {
  const compte = { ...e.compte }
  if (e.mienne) compte[e.mienne] = (compte[e.mienne] ?? 1) - 1
  if (cle) compte[cle] = (compte[cle] ?? 0) + 1
  return { compte, mienne: cle }
}

export const total = (e: Emotions) => Object.values(e.compte).reduce((a, n) => a + n, 0)

// Les plus données d'abord, trois au plus.
export const lesPlusDonnees = (e: Emotions) =>
  REACTIONS.map((r) => r.cle)
    .filter((cle) => (e.compte[cle] ?? 0) > 0)
    .sort((a, b) => (e.compte[b] ?? 0) - (e.compte[a] ?? 0))
    .slice(0, 3)
