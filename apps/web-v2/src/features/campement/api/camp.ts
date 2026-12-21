/**
 * QUOI     — la page « Le camp » et Supabase (migration 649) : y passer, la lire, réagir à une nouvelle ;
 *            poser ou retirer son mot, réagir au mot d'un autre (migrations 616, 622, 667).
 * POURQUOI — chaque geste passe par une fonction de la base, qui lit `auth.uid()`. La voix du mot va
 *            au même endroit que celle d'un récit.
 */
import type { CleReaction } from '@/shared/lib/emotions'
import { supabase } from '@/shared/supabase/client'
import { envoyerFichier } from './campement'
import { lireCamp } from './lireCamp'

// Lire le camp, c'est y passer : on est en ligne avant de regarder qui l'est.
export async function fetchCamp() {
  const passage = await supabase.rpc('passer_au_feu')
  if (passage.error) throw passage.error
  const { data, error } = await supabase.rpc('vie_du_camp')
  if (error) throw error
  return lireCamp(data)
}

// Une émotion sur une nouvelle, ou `null` pour retirer la mienne (migrations 630, 649).
export async function reagirAuFait(fait: string, emotion: CleReaction | null) {
  const { error } = await supabase.rpc('reagir_au_fait', {
    p_fait: fait,
    ...(emotion && { p_emotion: emotion }),
  })
  if (error) throw error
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
