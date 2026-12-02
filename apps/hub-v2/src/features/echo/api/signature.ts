/**
 * QUOI     — la signature d'Écho, ajoutée sous chaque réponse envoyée (mig 604) : la lire, l'enregistrer, déposer son logo.
 */
import { envoyerFichier } from '@/shared/lib/envoi'
import { supabase } from '@/shared/supabase/client'

export type Signature = { actif: boolean; nom: string; role: string; logo: string; site: string; instagram: string }

export async function lireSignature(): Promise<Signature> {
  const { data, error } = await supabase.rpc('echo_signature')
  if (error) {
    if (error.code === 'PGRST202') throw new Error('La signature n’est pas encore branchée à la base : la migration 604 reste à appliquer.')
    throw error
  }
  if (!data) throw new Error('La signature n’existe pas dans la base.')
  return data as unknown as Signature
}

export async function enregistrerSignature(s: Signature): Promise<void> {
  const { error } = await supabase.rpc('echo_enregistrer_signature', {
    p_actif: s.actif, p_nom: s.nom, p_role: s.role, p_logo: s.logo, p_site: s.site, p_instagram: s.instagram,
  })
  if (error) throw error
}

/** Le logo, déposé là où les photos des lettres le sont : une adresse publique, que les messageries savent afficher. */
export function deposerLogo(fichier: File): Promise<string> {
  const nom = `signature-${crypto.randomUUID()}.${fichier.type === 'image/png' ? 'png' : 'jpg'}`
  return envoyerFichier('missives', nom, fichier)
}
