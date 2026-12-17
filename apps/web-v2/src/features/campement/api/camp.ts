/**
 * QUOI     — la page « Le camp » et Supabase (migration 616) : la lire, passer au coin du feu, poser
 *            ou retirer son mot ; réagir à un haut fait ou au mot d'un autre (migration 630), répondre
 *            au mot en murmure (migration 622) ou au Registre, canal du Campement (migration 629).
 * POURQUOI — chaque geste passe par une fonction de la base, qui lit `auth.uid()` et vérifie qu'on
 *            est Porteur ; la voix du mot va au même endroit que celle d'un récit.
 */
import type { CleReaction } from '@/shared/lib/emotions'
import { supabase } from '@/shared/supabase/client'
import { envoyerFichier } from './campement'
import { lireCamp } from './lireCamp'

// Lire le camp, c'est y passer : on apparaît au coin du feu avant de le regarder.
export async function fetchCamp() {
  const passage = await supabase.rpc('passer_au_feu')
  if (passage.error) throw passage.error
  const { data, error } = await supabase.rpc('le_camp')
  if (error) throw error
  return lireCamp(data)
}

export async function poserMot(mot: { texte: string; voix: Blob | null }) {
  const voix = mot.voix && (await envoyerFichier(mot.voix))
  const { error } = await supabase.rpc('poser_mot', {
    ...(mot.texte.trim() && { p_texte: mot.texte }),
    ...(voix && { p_voix: voix }),
  })
  if (error) throw error
}

export async function retirerMot() {
  const { error } = await supabase.rpc('retirer_mot', {})
  if (error) throw error
}

// Sans émotion : la réaction est retirée.
export async function reagirAuMot(auteur: string, emotion: CleReaction | null) {
  const { error } = await supabase.rpc('reagir_au_mot', {
    p_auteur: auteur,
    ...(emotion && { p_emotion: emotion }),
  })
  if (error) throw error
}

export async function repondreAuMot(r: { auteur: string; texte: string }) {
  const { error } = await supabase.rpc('repondre_au_mot', { p_auteur: r.auteur, p_texte: r.texte })
  if (error) throw error
}

// Devant le camp : un message du Registre, canal du Campement, qui cite le mot.
export async function repondreAuRegistre(r: { auteur: string; texte: string }) {
  const { error } = await supabase.rpc('repondre_au_registre', {
    p_auteur: r.auteur,
    p_texte: r.texte,
  })
  if (error) throw error
}

// Une émotion sur un haut fait, ou `null` pour retirer la mienne (migration 630).
export async function reagirAuFait(fait: string, emotion: CleReaction | null) {
  const { error } = await supabase.rpc('reagir_au_fait', {
    p_fait: fait,
    ...(emotion && { p_emotion: emotion }),
  })
  if (error) throw error
}
