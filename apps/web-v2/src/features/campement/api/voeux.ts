/**
 * QUOI     — le sapin de Noël du camp (migration 659) : les vœux de l'année, accrocher le mien (ou le
 *            réécrire), en décrocher un.
 * POURQUOI — rien n'est supposé : chaque champ est prouvé.
 */
import { booleen, chaine, liste, objet, ouNull } from '@/shared/lib/lire'
import { supabase } from '@/shared/supabase/client'

export type Voeu = {
  id: string
  texte: string
  mien: boolean
  auteur: { id: string; nom: string; avatar: string | null }
}

function lireVoeu(v: unknown): Voeu {
  const o = objet(v)
  const a = objet(o.auteur)
  return {
    id: chaine(o.id),
    texte: chaine(o.texte),
    mien: booleen(o.mien),
    auteur: { id: chaine(a.id), nom: chaine(a.nom), avatar: ouNull(chaine)(a.avatar) },
  }
}

export async function fetchVoeux(): Promise<Voeu[]> {
  const { data, error } = await supabase.rpc('voeux_du_sapin')
  if (error) throw error
  return liste(lireVoeu)(data)
}

export async function accrocherVoeu(texte: string) {
  const { error } = await supabase.rpc('accrocher_voeu', { p_texte: texte })
  if (error) throw error
}

export async function decrocherVoeu(id: string) {
  const { error } = await supabase.rpc('decrocher_voeu', { p_id: id })
  if (error) throw error
}
