/**
 * QUOI     — les réponses aux lettres : les lire (echo_reponses) et en marquer une lue ou non lue (mig 601).
 * POURQUOI — c'est le webhook de Resend qui les écrit ; l'équipe les lit et les marque par ces deux RPC.
 */
import { appelerFonction, lireReponse } from '@/shared/lib/fonctions'
import { supabase } from '@/shared/supabase/client'

export type Genre = 'reponse' | 'absence' | 'desabonnement'

export type Reponse = {
  id: string
  de: string
  nom: string | null
  objet: string
  texte: string
  genre: Genre
  recuLe: string
  lu: boolean
  /** C'est la première fois que cette personne répond. */
  premiere: boolean
  /** Sa fiche est abonnée aux lettres. */
  abonne: boolean
  /** L'objet de la lettre à laquelle elle répond, s'il est connu. */
  lettre: string | null
  /** Les réponses d'Uriel, de la plus ancienne à la plus récente. */
  envoyees: { texte: string; envoyeLe: string }[]
}

type Ligne = Omit<Reponse, 'recuLe' | 'envoyees'> & { recu_le: string; envoyees?: { texte: string; envoye_le: string }[] }

// La fonction n'existe pas tant que la migration 601 n'est pas appliquée : on le dit au lieu d'un code d'erreur.
const PAS_ENCORE_BRANCHE = 'PGRST202'

export async function lireReponses(): Promise<Reponse[]> {
  const { data, error } = await supabase.rpc('echo_reponses')
  if (error) {
    if (error.code === PAS_ENCORE_BRANCHE) throw new Error('Les réponses ne sont pas encore branchées à la base : la migration 601 reste à appliquer.')
    throw error
  }
  // Avant la migration 603, la base ne rend pas « envoyees » : aucune réponse envoyée.
  return (data as unknown as Ligne[]).map(({ recu_le, envoyees, ...reste }) => ({
    ...reste,
    recuLe: recu_le,
    envoyees: (envoyees ?? []).map((e) => ({ texte: e.texte, envoyeLe: e.envoye_le })),
  }))
}

export async function marquerReponse(id: string, lu: boolean): Promise<void> {
  const { error } = await supabase.rpc('echo_marquer_reponse', { p_id: id, p_lu: lu })
  if (error) throw error
}

/** Envoie la réponse d'Uriel (fonction echo-repondre) : elle part par Resend, se range dans la conversation, et marque lu. */
export async function repondre(id: string, texte: string): Promise<void> {
  await lireReponse<{ ok: true }>(await appelerFonction('echo-repondre', { methode: 'POST', corps: { reponse_id: id, texte } }))
}
