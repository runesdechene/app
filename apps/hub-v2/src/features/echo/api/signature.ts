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

const COTE_DU_LOGO = 256

/** L'image en PNG carré de 256 px, rognée au centre : les messageries n'affichent pas toutes le WebP, et un logo n'a pas besoin de plus. */
async function enPng(fichier: File): Promise<File> {
  const image = await createImageBitmap(fichier)
  const cote = Math.min(image.width, image.height)
  const toile = document.createElement('canvas')
  toile.width = COTE_DU_LOGO
  toile.height = COTE_DU_LOGO
  const dessin = toile.getContext('2d')
  if (!dessin) throw new Error('Ce navigateur ne sait pas préparer l’image.')
  dessin.drawImage(image, (image.width - cote) / 2, (image.height - cote) / 2, cote, cote, 0, 0, COTE_DU_LOGO, COTE_DU_LOGO)
  const png = await new Promise<Blob | null>((fini) => { toile.toBlob(fini, 'image/png') })
  if (!png) throw new Error('L’image n’a pas pu être préparée.')
  return new File([png], 'logo.png', { type: 'image/png' })
}

/** Le logo, déposé là où les photos des lettres le sont : une adresse publique, que les messageries savent afficher. */
export async function deposerLogo(fichier: File): Promise<string> {
  return envoyerFichier('missives', `signature-${crypto.randomUUID()}.png`, await enPng(fichier))
}
