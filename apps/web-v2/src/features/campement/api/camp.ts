/**
 * QUOI     — la page « Le camp » et Supabase (migration 616) : la lire, passer au coin du feu, poser
 *            ou retirer son mot, lever sa chope pour un haut fait.
 * POURQUOI — chaque geste passe par une fonction de la base, qui lit `auth.uid()` et vérifie qu'on
 *            est Porteur ; la voix du mot va au même endroit que celle d'un récit.
 */
import { nombre, objet } from '@/shared/lib/lire'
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

export async function leverChopeFait(fait: string) {
  const { data, error } = await supabase.rpc('lever_chope_fait', { p_fait: fait })
  if (error) throw error
  return nombre(objet(data).chopes)
}
