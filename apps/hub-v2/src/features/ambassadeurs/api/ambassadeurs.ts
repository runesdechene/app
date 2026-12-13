/**
 * QUOI     — les ambassadeurs et égéries qu'Uriel choisit (mig 542), et la recherche d'un compte à nommer.
 * POURQUOI — la liste « Ambassadeurs et égéries » est au Hub : Écho la lit par son branchement, il ne l'écrit pas.
 */
import { supabase } from '@/shared/supabase/client'

export type Role = 'ambassadeur' | 'egerie'
export type Ambassadeur = { id: string; nom: string; avatar: string | null; role: Role; fragments: number }
export type CompteTrouve = { id: string; nom: string; email: string | null; avatar: string | null }

export const ROLES: Record<Role, string> = { ambassadeur: 'ambassadeur', egerie: 'égérie' }

export async function lireAmbassadeurs(): Promise<Ambassadeur[]> {
  const { data, error } = await supabase.rpc('hub_ambassadeurs')
  if (error) throw error
  return data as Ambassadeur[]
}

// Cinq comptes au plus, par nom ou e-mail : la même recherche que l'écran Comptes (hub_comptes).
export async function chercherComptes(recherche: string): Promise<CompteTrouve[]> {
  const { data, error } = await supabase.rpc('hub_comptes', { p_recherche: recherche, p_tri: 'nom', p_limite: 5 })
  if (error) throw error
  return (data as { lignes: CompteTrouve[] }).lignes
}

export async function nommerAmbassadeur(id: string, role: Role): Promise<void> {
  const { error } = await supabase.rpc('hub_ambassadeur', { p_user: id, p_role: role })
  if (error) throw error
}

export async function retirerAmbassadeur(id: string): Promise<void> {
  const { error } = await supabase.rpc('hub_retirer_ambassadeur', { p_user: id })
  if (error) throw error
}
