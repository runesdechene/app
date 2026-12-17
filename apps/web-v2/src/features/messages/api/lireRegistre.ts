/**
 * QUOI     — la forme d'un message du Registre, lue depuis le JSON de la migration 371 (son canal :
 *            le général, les bugs, ou une Compagnie, migration 422) ; et celle
 *            d'une arrivée (quelqu'un a rejoint EXPLORE), migrations 408 et 411. Un message retiré
 *            n'a plus de texte (`null`), un message modifié le dit (migration 502).
 * POURQUOI — rien n'est supposé : un canal ou un passage inconnu est refusé, pas deviné.
 */
import { estReaction, lireEmotions, type CleReaction, type Emotions } from '@/shared/lib/emotions'
import { booleen, chaine, liste, nombre, objet, ouNull } from '@/shared/lib/lire'

export type Canal = string // 'general', 'bugs', ou l'id d'une Compagnie (mig 422)
export type Message = {
  id: number
  canal: Canal
  canalNom: string | null // une Compagnie : son nom et sa couleur
  canalCouleur: string | null
  texte: string | null // null : retiré par son auteur
  modifie: boolean
  quand: string
  auteur: { id: string; nom: string; avatar: string | null }
  moi: boolean
  mentions: Mention[] // les Explorateurs mentionnés (@Nom), migration 373
  mentionneMoi: boolean
  reactions: Reaction[] // qui a réagi, et son émotion : une par personne (migration 630)
  emotions: Emotions
  cite: MotCite | null // le mot du coin du feu auquel il répond (migration 629)
  repond: MessageCite | null // le message auquel il répond (migration 636)
}
// Lu à chaque fois : modifié, il suit ; retiré, il n'a plus de texte.
export type MessageCite = { id: number; nom: string; texte: string | null }
// Un mot dure 24 h : la réponse en garde l'auteur, le texte ou la voix ; l'émotion que j'y ai mise
// se lit à chaque fois (migration 632).
export type MotCite = {
  nom: string
  texte: string | null
  voix: string | null
  emotion: CleReaction | null
}
export type Mention = { id: string; nom: string }
export type Personne = Mention & { avatar: string | null }
export type Reaction = Personne & { emotion: string }
export type Passage = {
  id: string
  type: 'arrivee'
  quand: string
  qui: Personne
  moi: boolean
}

export const CANAUX_FIXES: readonly Canal[] = ['general', 'bugs']

function lireMention(v: unknown): Mention {
  const m = objet(v)
  return { id: chaine(m.id), nom: chaine(m.nom) }
}

function lirePersonne(v: unknown): Personne {
  return { ...lireMention(v), avatar: ouNull(chaine)(objet(v).avatar) }
}

export const lirePersonnes = liste(lirePersonne)

// Les arrivées seulement (Uriel, 05/10 : les connexions n'apportaient rien). Celles que la base
// rend encore avant la migration 411 sont laissées de côté, sans erreur.
export function lirePassages(v: unknown): Passage[] {
  return liste(objet)(v)
    .filter((p) => p.type === 'arrivee')
    .map((p) => ({
      id: chaine(p.id),
      type: 'arrivee' as const,
      quand: chaine(p.quand),
      qui: lirePersonne(p.qui),
      moi: booleen(p.moi),
    }))
}

function lireReaction(v: unknown): Reaction {
  return { ...lirePersonne(v), emotion: chaine(objet(v).emotion) }
}

function lireMotCite(v: unknown): MotCite {
  const c = objet(v)
  return {
    nom: chaine(c.nom),
    texte: ouNull(chaine)(c.texte),
    voix: ouNull(chaine)(c.voix),
    emotion: estReaction(c.emotion) ? c.emotion : null,
  }
}

function lireMessageCite(v: unknown): MessageCite {
  const c = objet(v)
  return { id: nombre(c.id), nom: chaine(c.nom), texte: ouNull(chaine)(c.texte) }
}

function lireMessage(v: unknown): Message {
  const m = objet(v)
  const a = objet(m.auteur)
  return {
    id: nombre(m.id),
    canal: chaine(m.canal),
    // Absents avant la migration 422 : le général et les bugs n'en ont pas.
    canalNom: ouNull(chaine)(m.canalNom ?? null),
    canalCouleur: ouNull(chaine)(m.canalCouleur ?? null),
    texte: ouNull(chaine)(m.texte),
    modifie: m.modifie === true, // absent avant la migration 502
    quand: chaine(m.quand),
    auteur: { id: chaine(a.id), nom: chaine(a.nom), avatar: ouNull(chaine)(a.avatar) },
    moi: booleen(m.moi),
    // Absents tant que la migration 373 n'est pas passée : aucune mention.
    mentions: Array.isArray(m.mentions) ? liste(lireMention)(m.mentions) : [],
    mentionneMoi: m.mentionneMoi === true,
    reactions: liste(lireReaction)(m.reactions),
    emotions: lireEmotions(m.emotions, m.mienne),
    cite: m.cite ? lireMotCite(m.cite) : null, // absent avant la migration 629
    repond: m.repond ? lireMessageCite(m.repond) : null, // absent avant la migration 636
  }
}

export const lireRegistre = liste(lireMessage)
