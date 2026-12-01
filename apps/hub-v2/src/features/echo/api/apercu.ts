/**
 * QUOI     — ce que l'Aperçu lit dans la base : les envois (hub_envois) et les listes (hub_listes).
 * POURQUOI — Écho ne tient que ce dont il a besoin, avec ses propres types : il ne dépend d'aucune autre zone du Hub.
 */
import { supabase } from '@/shared/supabase/client'

export type Lettre = {
  id: number
  objet: string
  statut: 'brouillon' | 'programmee' | 'en_cours' | 'envoyee'
  date: string
  envoyes: number
  /** Compris dans les envoyés : l'adresse ne reçoit pas. */
  rebonds: number
}

export type Liste = { cle: string; avecAccord: number }

export async function lireLettres(): Promise<Lettre[]> {
  const { data, error } = await supabase.rpc('hub_envois')
  if (error) throw error
  return data as Lettre[]
}

export async function lireListes(): Promise<Liste[]> {
  const { data, error } = await supabase.rpc('hub_listes')
  if (error) throw error
  return (data as { cle: string; avec_accord: number }[]).map((l) => ({ cle: l.cle, avecAccord: l.avec_accord }))
}
