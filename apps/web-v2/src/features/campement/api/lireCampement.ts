/**
 * QUOI     — la forme du Campement lue depuis `campement()` (migration 613) : pour un Porteur, ses
 *            récits ; pour les autres, de quoi dessiner la porte (combien, quelques avatars).
 * POURQUOI — rien n'est supposé : chaque champ est prouvé.
 */
import { booleen, chaine, liste, nombre, objet, ouNull } from '@/shared/lib/lire'

export type Recit = {
  id: string
  quand: string
  auteur: { id: string; nom: string; avatar: string | null }
  titre: string
  texte: string | null
  photos: string[]
  voix: string | null
  emotion: string | null
  evocation: string | null
  chopes: number
  leve: boolean
  moi: boolean
}

export type Campement =
  | { porteur: true; recits: Recit[] }
  | { porteur: false; porteurs: number; avatars: string[] }
  | { bientot: true; porteur: false } // fermé à tous sauf l'équipe (mig 615)

const lireRecit = (v: unknown): Recit => {
  const r = objet(v)
  const a = objet(r.auteur)
  return {
    id: chaine(r.id),
    quand: chaine(r.quand),
    auteur: { id: chaine(a.id), nom: chaine(a.nom), avatar: ouNull(chaine)(a.avatar) },
    titre: chaine(r.titre),
    texte: ouNull(chaine)(r.texte),
    photos: liste(chaine)(r.photos),
    voix: ouNull(chaine)(r.voix),
    emotion: ouNull(chaine)(r.emotion),
    evocation: ouNull(chaine)(r.evocation),
    chopes: nombre(r.chopes),
    leve: booleen(r.leve),
    moi: booleen(r.moi),
  }
}

export function lireCampement(v: unknown): Campement {
  const c = objet(v)
  if (c.bientot === true) return { bientot: true, porteur: false }
  if (booleen(c.porteur)) return { porteur: true, recits: liste(lireRecit)(c.recits) }
  return { porteur: false, porteurs: nombre(c.porteurs), avatars: liste(chaine)(c.avatars) }
}
