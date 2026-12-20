/**
 * QUOI     — la page « Le camp » et Supabase (migration 649) : y passer, la lire, réagir à une nouvelle.
 * POURQUOI — chaque geste passe par une fonction de la base, qui lit `auth.uid()` et vérifie qu'on
 *            est Porteur.
 */
import type { CleReaction } from '@/shared/lib/emotions'
import { supabase } from '@/shared/supabase/client'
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
