/**
 * QUOI     — envoyer des photos dans le dossier du compte (`place-images/places/<moi>/`) : la grande
 *            et sa vignette, une photo après l'autre ; les effacer quand on les retire.
 * POURQUOI — l'ajout d'un lieu, « Modifier la fiche » et le Carnet de passage envoient leurs photos
 *            de la même façon ; la base vérifie ensuite que chacune est bien dans ce dossier.
 * ATTENTION — `upsert` : une pose ratée se rejoue sans buter sur une photo déjà partie.
 */
import type { PhotoAEnvoyer } from '@/shared/lib/photo'
import { supabase } from './client'

const SEAU = 'place-images'

export type ImageEnvoyee = { id: string; url: string; thumb: string }

async function envoyer(chemin: string, blob: Blob) {
  const { error } = await supabase.storage
    .from(SEAU)
    .upload(chemin, blob, { contentType: 'image/webp', upsert: true })
  if (error) throw error
  return supabase.storage.from(SEAU).getPublicUrl(chemin).data.publicUrl
}

export async function envoyerPhotos(photos: PhotoAEnvoyer[]): Promise<ImageEnvoyee[]> {
  const { data } = await supabase.auth.getSession()
  const moi = data.session?.user.id
  if (!moi) throw new Error('Connexion requise')
  const images: ImageEnvoyee[] = []
  // Une à une : sur un téléphone en montagne, dix envois à la fois échouent ensemble.
  for (const photo of photos) {
    const dossier = `places/${moi}/${photo.id}`
    const url = await envoyer(`${dossier}.webp`, photo.grande)
    const thumb = await envoyer(`${dossier}_thumb.webp`, photo.vignette)
    images.push({ id: photo.id, url, thumb })
  }
  return images
}

// La grande et sa vignette, d'après l'adresse rendue par `envoyerPhotos`. Le stockage ne laisse
// effacer que son propre dossier, ou l'équipe (politique `place_images_effacer`).
// Un échec laisse le fichier, sans plus d'adresse dans l'appli : on ne bloque pas un retrait réussi.
export async function effacerPhoto(url: string) {
  const chemin = url.split(`/object/public/${SEAU}/`)[1]
  // La forme que la base exige d'une photo de message (mig 642) : rien d'autre ne s'efface.
  if (!chemin || !/^places\/[^/]+\/[A-Za-z0-9-]+\.webp$/.test(chemin)) return
  await supabase.storage.from(SEAU).remove([chemin, chemin.replace(/\.webp$/, '_thumb.webp')])
}
