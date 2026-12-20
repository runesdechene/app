/**
 * QUOI     — le Panthéon (migration 653) : le nombre de Porteurs, les motifs du catalogue, le classement
 *            des collections et les plus anciens Porteurs (les sept premiers, et moi).
 * POURQUOI — rien n'est supposé : chaque champ est prouvé.
 */
import { booleen, chaine, liste, nombre, objet, ouNull } from '@/shared/lib/lire'
import { supabase } from '@/shared/supabase/client'

export type Motif = { id: number; nom: string; image: string | null }

export type Porteur = {
  id: string
  nom: string
  avatar: string | null
  moi: boolean
  rang: number
  nombre: number
  motifs: number[]
  depuis: string
}

export type Pantheon = {
  porteurs: number
  motifs: Motif[]
  collections: Porteur[]
  anciens: Porteur[]
}

function lirePorteur(v: unknown): Porteur {
  const p = objet(v)
  return {
    id: chaine(p.id),
    nom: chaine(p.nom),
    avatar: ouNull(chaine)(p.avatar),
    moi: booleen(p.moi),
    rang: nombre(p.rang),
    nombre: nombre(p.nombre),
    motifs: liste(nombre)(p.motifs),
    depuis: chaine(p.depuis),
  }
}

export function lirePantheon(v: unknown): Pantheon {
  const p = objet(v)
  return {
    porteurs: nombre(p.porteurs),
    motifs: liste((m) => {
      const o = objet(m)
      return { id: nombre(o.id), nom: chaine(o.nom), image: ouNull(chaine)(o.image) }
    })(p.motifs),
    collections: liste(lirePorteur)(p.collections),
    anciens: liste(lirePorteur)(p.anciens),
  }
}

export async function fetchPantheon() {
  const { data, error } = await supabase.rpc('pantheon')
  if (error) throw error
  return lirePantheon(data)
}
