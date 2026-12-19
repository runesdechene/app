/**
 * QUOI     — la forme du Campement lue depuis `campement()` (migration 613) : pour un Porteur, ses
 *            récits ; pour les autres, de quoi dessiner la porte (combien, quelques avatars).
 * POURQUOI — rien n'est supposé : chaque champ est prouvé.
 */
import { booleen, chaine, liste, nombre, objet, ouNull } from '@/shared/lib/lire'
import { lireEmotions, type Emotions } from '@/shared/lib/emotions'

export type Recit = {
  id: string
  quand: string
  auteur: { id: string; nom: string; avatar: string | null }
  titre: string
  seul: boolean // un sondage sans récit (mig 647) : son titre est sa question
  texte: string | null
  photos: string[]
  voix: string | null
  video: string | null
  emotion: string | null
  evocation: string | null
  emotions: Emotions // une par personne (migration 630)
  moi: boolean
  sondage: Sondage | null
  enigme: Enigme | null
  // Sur la Carte (mig 619) : le lieu, seulement pour qui l'a découvert ; la zone, pour tous.
  lieu: { id: string; nom: string } | null
  zone: { nom: string; lat: number; lng: number } | null
}

// Les voix ne viennent qu'après avoir voté (ou à l'auteur) : sinon `null` (mig 617).
export type Sondage = {
  question: string
  choix: string[]
  officiel: boolean // signé « Runes de Chêne » par l'équipe (mig 646)
  monVote: number | null
  votants: number
  voix: number[] | null
}

// La bonne réponse n'arrive qu'après avoir répondu (ou à l'auteur) : sinon `null` (mig 618).
export type Enigme = {
  question: string
  choix: string[]
  maReponse: string | null
  reponse: string | null
  trouvee: number
}

const lireEnigme = (v: unknown): Enigme => {
  const e = objet(v)
  return {
    question: chaine(e.question),
    choix: liste(chaine)(e.choix),
    maReponse: ouNull(chaine)(e.ma_reponse),
    reponse: ouNull(chaine)(e.reponse),
    trouvee: nombre(e.trouvee),
  }
}

const lireSondage = (v: unknown): Sondage => {
  const s = objet(v)
  return {
    question: chaine(s.question),
    choix: liste(chaine)(s.choix),
    officiel: booleen(s.officiel),
    monVote: ouNull(nombre)(s.mon_vote),
    votants: nombre(s.votants),
    voix: ouNull(liste(nombre))(s.voix),
  }
}

export type Campement =
  | { porteur: true; recits: Recit[] }
  | { porteur: false; porteurs: number; avatars: string[] }
  | { bientot: true; porteur: false } // fermé à tous sauf l'équipe (mig 615)

const lireLieu = (v: unknown) => {
  const l = objet(v)
  return { id: chaine(l.id), nom: chaine(l.nom) }
}

const lireZone = (v: unknown) => {
  const z = objet(v)
  return { nom: chaine(z.nom), lat: nombre(z.lat), lng: nombre(z.lng) }
}

const lireRecit = (v: unknown): Recit => {
  const r = objet(v)
  const a = objet(r.auteur)
  return {
    id: chaine(r.id),
    quand: chaine(r.quand),
    auteur: {
      id: chaine(a.id),
      nom: chaine(a.nom),
      avatar: ouNull(chaine)(a.avatar),
    },
    titre: chaine(r.titre),
    seul: booleen(r.seul),
    texte: ouNull(chaine)(r.texte),
    photos: liste(chaine)(r.photos),
    voix: ouNull(chaine)(r.voix),
    video: ouNull(chaine)(r.video),
    emotion: ouNull(chaine)(r.emotion),
    evocation: ouNull(chaine)(r.evocation),
    emotions: lireEmotions(r.emotions, r.mienne),
    moi: booleen(r.moi),
    sondage: ouNull(lireSondage)(r.sondage),
    enigme: ouNull(lireEnigme)(r.enigme),
    lieu: ouNull(lireLieu)(r.lieu),
    zone: ouNull(lireZone)(r.zone),
  }
}

export function lireCampement(v: unknown): Campement {
  const c = objet(v)
  if (c.bientot === true) return { bientot: true, porteur: false }
  if (booleen(c.porteur)) return { porteur: true, recits: liste(lireRecit)(c.recits) }
  return { porteur: false, porteurs: nombre(c.porteurs), avatars: liste(chaine)(c.avatars) }
}
