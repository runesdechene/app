/**
 * QUOI     — les messages automatiques d'Écho : lire et enregistrer celui de « première réponse » (mig 601).
 */
import { supabase } from '@/shared/supabase/client'

export type Message = { actif: boolean; objet: string; texte: string }

const CLE = 'premiere_reponse'
const PAS_ENCORE_BRANCHE = 'PGRST202'

export async function lireMessage(): Promise<Message> {
  const { data, error } = await supabase.rpc('echo_message', { p_cle: CLE })
  if (error) {
    if (error.code === PAS_ENCORE_BRANCHE) throw new Error('Les messages automatiques ne sont pas encore branchés à la base : la migration 601 reste à appliquer.')
    throw error
  }
  if (!data) throw new Error('Le message de première réponse n’existe pas dans la base.')
  return data as unknown as Message
}

export async function enregistrerMessage(m: Message): Promise<void> {
  const { error } = await supabase.rpc('echo_enregistrer_message', { p_cle: CLE, p_actif: m.actif, p_objet: m.objet, p_texte: m.texte })
  if (error) throw error
}
