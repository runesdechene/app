/**
 * QUOI     — la page « Le camp » et Supabase (migration 616) : la lire, passer au coin du feu, poser
 *            ou retirer son mot, lever sa chope pour un haut fait ; réagir au mot d'un autre ou lui
 *            répondre en murmure (migration 622) ; ce que le tchat du feu a de nouveau (migration 627).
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

// Sans émotion : la réaction est retirée.
export async function reagirAuMot(r: { auteur: string; emotion: string | null; note: string }) {
  const { error } = await supabase.rpc('reagir_au_mot', {
    p_auteur: r.auteur,
    ...(r.emotion && { p_emotion: r.emotion }),
    ...(r.note.trim() && { p_note: r.note }),
  })
  if (error) throw error
}

export async function repondreAuMot(r: { auteur: string; texte: string }) {
  const { error } = await supabase.rpc('repondre_au_mot', { p_auteur: r.auteur, p_texte: r.texte })
  if (error) throw error
}

const RIEN = { messages: 0, mentions: 0 }

// Le tchat du feu depuis mon dernier passage : les messages des autres, et ceux qui me mentionnent.
// Hors du camp, la base ne rend rien.
export async function fetchTchatNonLus() {
  const { data, error } = await supabase.rpc('tchat_du_camp_non_lus')
  if (error) throw error
  if (data === null) return RIEN
  const n = objet(data)
  return { messages: nombre(n.messages), mentions: nombre(n.mentions) }
}

export async function marquerTchatLu() {
  const { error } = await supabase.rpc('marquer_tchat_du_camp_lu')
  if (error) throw error
}

export async function leverChopeFait(fait: string) {
  const { data, error } = await supabase.rpc('lever_chope_fait', { p_fait: fait })
  if (error) throw error
  return nombre(objet(data).chopes)
}
