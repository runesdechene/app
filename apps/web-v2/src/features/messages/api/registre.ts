/**
 * QUOI     — le Registre et Supabase (migration 371) : lire, écrire, et écouter les nouveaux
 *            messages en direct.
 * POURQUOI — lire et écrire passent par des fonctions de la base (le nom posé par elle) ;
 *            l'écoute est celle du temps réel de Supabase, qui respecte les règles d'accès de la
 *            table : on n'y voit que les canaux qu'on a le droit de lire.
 */
import { nombre, objet } from '@/shared/lib/lire'
import type { CleReaction } from '@/shared/lib/emotions'
import { ecouterCampement } from '@/shared/supabase/campement'
import { preparerPhoto } from '@/shared/lib/photo'
import { supabase } from '@/shared/supabase/client'
import { effacerPhoto, envoyerPhotos } from '@/shared/supabase/photos'
import { lirePassages, lirePersonnes, lireRegistre, type Canal } from './lireRegistre'

// Les 200 derniers messages (le plus que la base rende) : une mention reste retrouvable un moment
// (Uriel, 30/09 : « il faudra un historique plus grand »).
export async function fetchRegistre(canaux: readonly Canal[]) {
  const { data, error } = await supabase.rpc('registre', {
    p_canaux: [...canaux],
    p_limite: 200,
  })
  if (error) throw error
  return lireRegistre(data)
}

// Les gens qui passent (migration 408) : les arrivées, et la dernière connexion de chacun.
// 620 : le canal du Campement, pour ceux du camp (l'équipe pendant l'essai).
export async function fetchCanalDuCamp() {
  const { data, error } = await supabase.rpc('canal_du_camp')
  if (error) throw error
  return data
}

export async function fetchPassages() {
  const { data, error } = await supabase.rpc('passages_au_registre')
  if (error) throw error
  return lirePassages(data)
}

// `mentions` : les identifiants des Explorateurs mentionnés (@Nom) — la base vérifie chacun.
// `repondA` : le message du même canal auquel il répond (migration 636).
export async function ecrire(
  canal: Canal,
  texte: string,
  mentions: string[],
  repondA: number | null,
  photo: string | null = null,
) {
  const { error } = await supabase.rpc('ecrire_au_registre', {
    p_canal: canal,
    p_texte: texte,
    p_mentions: mentions,
    ...(repondA !== null && { p_repond_a: repondA }),
    ...(photo !== null && { p_photo: photo }),
  })
  if (error) throw error
}

// Une émotion sur un message, ou `null` pour retirer la mienne : une par personne (migration 630).
export async function reagirAuMessage(id: number, emotion: CleReaction | null) {
  const { error } = await supabase.rpc('reagir_au_message', {
    p_message: id,
    ...(emotion && { p_emotion: emotion }),
  })
  if (error) throw error
}

// Son propre message (migration 502) : le modifier dans ses 15 minutes, le retirer quand on veut ;
// l'équipe retire aussi celui d'un autre, ou sa seule photo (migration 644).
export async function modifierMessage(id: number, texte: string) {
  const { error } = await supabase.rpc('modifier_message', { p_message: id, p_texte: texte })
  if (error) throw error
}

// Retirée, la photo quitte aussi le stockage : une adresse gardée ne l'ouvre plus.
export async function retirerMessage(id: number, photo: string | null) {
  const { error } = await supabase.rpc('retirer_message', { p_message: id })
  if (error) throw error
  if (photo) await effacerPhoto(photo)
}

export async function retirerPhoto(id: number, photo: string) {
  const { error } = await supabase.rpc('retirer_photo', { p_message: id })
  if (error) throw error
  await effacerPhoto(photo)
}

// Les Explorateurs dont le nom commence par ce qu'on tape après « @ ».
export async function chercherExplorateurs(debut: string) {
  // Jusqu'à 12 : « le » en touche des dizaines (migration 407).
  const { data, error } = await supabase.rpc('chercher_explorateurs', {
    p_debut: debut,
    p_limite: 12,
  })
  if (error) throw error
  return lirePersonnes(data)
}

// Prévient à chaque message écrit, modifié ou retiré ; rend de quoi arrêter d'écouter.
// Un canal par écoute (comme les Murmures) : le Registre ouvert et le point de l'onglet écoutent
// en même temps, et Supabase refuse d'abonner deux fois le même nom.
// Le canal du Campement n'est pas poussé par le temps réel (pas de règle de lecture) : qui le lit
// écoute aussi son signal (mig 626), le même que le reste du camp.
export function ecouterRegistre(nouveau: () => void, avecLeCamp = false): () => void {
  const canal = supabase
    .channel(`registre-${crypto.randomUUID()}`)
    .on('postgres_changes', { event: '*', schema: 'public', table: 'chat_messages' }, nouveau)
    .subscribe()
  const arreterLeCamp = avecLeCamp ? ecouterCampement(nouveau) : null
  return () => {
    void supabase.removeChannel(canal)
    arreterLeCamp?.()
  }
}

// Depuis mon dernier passage dans chaque canal (migrations 394, 639) : les messages des autres, en
// tout et canal par canal, et ceux qui me mentionnent.
export async function fetchRegistreNonLus() {
  const { data, error } = await supabase.rpc('registre_non_lus')
  if (error) throw error
  const n = objet(data)
  const canaux = Object.entries(objet(n.canaux ?? {})).map(([c, v]) => [c, nombre(v)] as const)
  return {
    messages: nombre(n.messages),
    mentions: nombre(n.mentions),
    canaux: Object.fromEntries(canaux),
  }
}

// J'ai lu ce canal jusqu'à son dernier message.
export async function marquerRegistreLu(canal: Canal) {
  const { error } = await supabase.rpc('marquer_registre_lu', { p_canal: canal })
  if (error) throw error
}

// Une photo jointe à un message (migration 642) : réduite à l'envoi (grande et vignette), posée dans
// mon dossier comme celles des récits ; le message garde l'adresse de la grande.
export async function envoyerUnePhoto(fichier: File): Promise<string> {
  const preparee = await preparerPhoto(fichier)
  const [image] = await envoyerPhotos([{ id: crypto.randomUUID(), ...preparee }])
  if (!image) throw new Error('photo non envoyée')
  return image.url
}
