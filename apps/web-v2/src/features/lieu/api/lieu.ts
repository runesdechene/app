/**
 * QUOI     — tout ce que la fiche d'un lieu demande à Supabase (migrations 364-367).
 * POURQUOI — chaque fonction rend une donnée typée ou lève : jamais un `{ error }` à vérifier
 *            plus loin. Les fonctions de la base lisent `auth.uid()` : on n'envoie jamais qui on est.
 */
import { booleen, chaine, liste, objet } from '@/shared/lib/lire'
import { supabase } from '@/shared/supabase/client'
import type { Point } from '@/shared/lib/distance'
import type { PhotoAEnvoyer } from '@/shared/lib/photo'
import { envoyerPhotos } from '@/shared/supabase/photos'
import { lireCarnet, lireCoeurs, type Coeurs } from '@/shared/lib/carnet'
import {
  lireEmotions,
  lireReacteur,
  type CleReaction,
  type Emotions,
  type Reacteur,
} from '@/shared/lib/emotions'
import {
  lireCompagnons,
  lireCoutDecouverte,
  lireHistoire,
  lireVersionDetail,
  lireFiche,
  lireConquete,
  lireRecompense,
} from './lireLieu'

export async function fetchFiche(id: string) {
  const { data, error } = await supabase.rpc('fiche_lieu', { p_id: id })
  if (error) throw error
  return lireFiche(data)
}

export async function basculerEnvie(id: string) {
  const { data, error } = await supabase.rpc('basculer_envie', { p_id: id })
  if (error) throw error
  return booleen(data)
}

// Ma position pour la base, ou rien : sans position, la base prend le prix le plus haut.
function ouJeSuis(position: Point | null) {
  return position ? { p_lat: position.latitude, p_lng: position.longitude } : {}
}

// Découvrir depuis ma position : au-delà de 100 km, la base fait payer de l'énergie (399).
export async function decouvrirLieu(id: string, position: Point | null) {
  const { data, error } = await supabase.rpc('decouvrir_lieu', { p_id: id, ...ouJeSuis(position) })
  if (error) throw error
  return lireRecompense(data)
}

export async function fetchCoutDecouverte(id: string, position: Point | null) {
  const { data, error } = await supabase.rpc('cout_decouverte', { p_id: id, ...ouJeSuis(position) })
  if (error) throw error
  return lireCoutDecouverte(data)
}

export async function visiterLieu(id: string, lat: number, lng: number) {
  const { data, error } = await supabase.rpc('visiter_lieu', { p_id: id, p_lat: lat, p_lng: lng })
  if (error) throw error
  return lireRecompense(data) // mig 537 : la fête de la visite
}

// « J'y suis allé » (mig 531) : un lieu visité avant Explore, au mois près.
export async function declarerSouvenir(id: string, annee: number, mois: number) {
  const { error } = await supabase.rpc('declarer_souvenir', {
    p_id: id,
    p_annee: annee,
    p_mois: mois,
  })
  if (error) throw error
}

export async function signalerPresence(lat: number, lng: number) {
  const { error } = await supabase.rpc('signaler_presence', { p_lat: lat, p_lng: lng })
  if (error) throw error
}

export async function fetchCompagnons(id: string) {
  const { data, error } = await supabase.rpc('compagnons_possibles', { p_id: id })
  if (error) throw error
  return lireCompagnons(data)
}

// On ne revendique plus « pour » une Compagnie (Uriel, 01/11) : `p_pour_compagnie` n'est plus envoyé.
export async function revendiquerLieu(id: string, compagnons: string[], nom: string | null) {
  const { data, error } = await supabase.rpc('revendiquer_lieu', {
    p_id: id,
    p_compagnons: compagnons,
    p_nom: nom ?? '',
  })
  if (error) throw error
  return lireConquete(data)
}

// delete_place (V1, gardée par la 347) : auteur ou admin, vérifié en base. Elle rend son refus
// ({ error }) au lieu de le lever ; la cascade emporte les visites et les découvertes.
export async function supprimerLieu(id: string, moi: string) {
  const { data, error } = await supabase.rpc('delete_place', { p_user_id: moi, p_place_id: id })
  if (error) throw error
  const refus = objet(data).error
  if (refus !== undefined) throw new Error(chaine(refus))
}

// Les réactions d'un lieu (mig 675) : une par compte, comme partout ; `gens` garde la liste d'avant.
export type ReactionsDuLieu = Coeurs & { emotions: Emotions; personnes: Reacteur[] }

export async function fetchCoeurs(id: string): Promise<ReactionsDuLieu | null> {
  const { data, error } = await supabase.rpc('coeurs_du_lieu', { p_id: id })
  if (error) throw error
  const coeurs = lireCoeurs(data)
  if (!coeurs) return null
  const o = objet(data)
  return {
    ...coeurs,
    emotions: lireEmotions(o.emotions, o.mienne),
    personnes: liste(lireReacteur)(o.reactions),
  }
}

// Sans émotion : retirer la mienne. Jamais sur son propre lieu.
export async function reagirAuLieu(id: string, cle: CleReaction | null) {
  const { error } = await supabase.rpc('reagir_au_lieu', {
    p_id: id,
    ...(cle && { p_emotion: cle }),
  })
  if (error) throw error
}

export async function fetchHistoire(id: string) {
  const { data, error } = await supabase.rpc('histoire_du_lieu', { p_id: id })
  if (error) throw error
  return lireHistoire(data)
}

// Une version de la fiche, avant et après (mig 415).
export async function fetchVersion(id: number) {
  const { data, error } = await supabase.rpc('version_du_lieu', { p_version: id })
  if (error) throw error
  return lireVersionDetail(data)
}

// Reposer une version (mig 387) : les mêmes règles que modifier, et une version de plus.
export async function revenirAVersion(version: number) {
  const { error } = await supabase.rpc('revenir_a_version', { p_version: version })
  if (error) throw error
}

export type Raison = 'n_existe_pas' | 'prive_ou_dangereux' | 'doublon' | 'contenu' | 'autre'

export async function signalerLieu(id: string, raison: Raison, precision: string) {
  const { error } = await supabase.rpc('signaler_lieu', {
    p_id: id,
    p_raison: raison,
    p_precision: precision,
  })
  if (error) throw error
}

// Le Carnet de passage (mig 389) : les mots d'un lieu (les premiers seulement, pour la fiche).
export async function fetchCarnet(id: string, limite: number | null) {
  const { data, error } = await supabase.rpc('carnet_du_lieu', {
    p_id: id,
    ...(limite !== null && { p_limite: limite }),
  })
  if (error) throw error
  return lireCarnet(data)
}

// Écrire au carnet : les photos partent d'abord dans mon dossier, puis le mot.
export async function ecrireAuCarnet(
  id: string,
  texte: string,
  photos: PhotoAEnvoyer[],
  parent: number | null,
) {
  const images = photos.length > 0 ? await envoyerPhotos(photos) : []
  const { error } = await supabase.rpc('ecrire_au_carnet', {
    p_id: id,
    p_texte: texte,
    p_images: images.map((i) => ({ url: i.url })),
    ...(parent !== null && { p_parent: parent }),
  })
  if (error) throw error
}

// Un cœur par personne sur un mot (mig 390) : il s'allume ou s'éteint.
export async function basculerCoeurMot(id: number) {
  const { error } = await supabase.rpc('basculer_coeur_mot', { p_id: id })
  if (error) throw error
}

export async function effacerMot(id: number) {
  const { error } = await supabase.rpc('effacer_mot', { p_id: id })
  if (error) throw error
}

// Une fiche ouverte (migration 469) : le lieu cesse d'être « nouveau » pour moi, et ses vues comptent
// pour ses paliers. Sans attendre : la requête ne part qu'avec `then()` (.claude/rules/v2.md).
export function noterLieuVu(id: string) {
  void supabase.rpc('lieu_vu', { p_id: id }).then()
}
