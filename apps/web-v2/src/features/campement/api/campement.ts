/**
 * QUOI     — le Campement et Supabase (migration 613) : lire le fil ou l'archive, partager un
 *            récit (photos et voix d'abord envoyées), y réagir, retirer un récit.
 * POURQUOI — chaque geste passe par une fonction de la base, qui lit `auth.uid()`, vérifie qu'on
 *            est Porteur et que les fichiers sont bien dans son dossier.
 */
import { booleen, chaine, liste, nombre, objet, ouNull } from '@/shared/lib/lire'
import { lireCarnet } from '@/shared/lib/carnet'
import { preparerPhoto, type PhotoAEnvoyer } from '@/shared/lib/photo'
import { supabase } from '@/shared/supabase/client'
import { envoyerPhotos } from '@/shared/supabase/photos'
import type { CleEmotion, CleReaction } from '@/shared/lib/emotions'
import { lireCampement } from './lireCampement'

export async function fetchCampement(archive = false, avant?: string) {
  const { data, error } = await supabase.rpc('campement', {
    p_archive: archive,
    ...(avant !== undefined && { p_avant: avant }),
  })
  if (error) throw error
  return lireCampement(data)
}

export type RecitAPartager = {
  titre: string // vide pour un sondage seul (mig 647)
  texte: string
  photos: File[]
  voix: Blob | null
  video: File | null
  emotion: CleEmotion | null
  evocation: string
  // Par-dessus, un sondage ou une énigme (la bonne réponse : son rang, de 1 à n).
  couche:
    | { sondage: { question: string; choix: string[]; officiel: boolean } }
    | { enigme: { question: string; reponses: string[]; bonne: number } }
    | null
  // Sur la Carte : un lieu précis (dévoilé à qui l'a découvert) ou son coin, sur la Carte.
  ancrage: { lieu: string; zone: boolean } | null
}

export type LieuTrouve = { id: string; nom: string; region: string | null }

// Les lieux qu'on peut relier à son récit : la recherche de la vitrine, quelques-uns.
export async function chercherLieux(texte: string): Promise<LieuTrouve[]> {
  const { data, error } = await supabase.rpc('recherche_publique', { p_texte: texte, p_limite: 6 })
  if (error) throw error
  return liste((v) => {
    const l = objet(v)
    return { id: chaine(l.id), nom: chaine(l.nom), region: ouNull(chaine)(l.region) }
  })(objet(data).lieux)
}

const EXTENSIONS: Record<string, string> = {
  'audio/mp4': 'm4a',
  'audio/webm': 'webm',
  'video/mp4': 'mp4',
  'video/webm': 'webm',
  'video/quicktime': 'mov',
}

// La voix ou la vidéo (d'un récit, ou d'un mot au camp) va dans mon dossier du seau
// (`<moi>/recits/`), seul endroit que la base accepte, sous une extension qu'elle connaît.
export async function envoyerFichier(fichier: Blob) {
  const { data } = await supabase.auth.getSession()
  const moi = data.session?.user.id
  if (!moi) throw new Error('Connexion requise')
  const extension = EXTENSIONS[fichier.type.split(';')[0] ?? ''] ?? 'webm'
  const chemin = `${moi}/recits/${crypto.randomUUID()}.${extension}`
  const seau = supabase.storage.from('place-images')
  const { error } = await seau.upload(chemin, fichier, { contentType: fichier.type })
  if (error) throw error
  return seau.getPublicUrl(chemin).data.publicUrl
}

export async function partager(r: RecitAPartager): Promise<string> {
  const preparees = await Promise.all(r.photos.map(preparerPhoto))
  const photos = await envoyerPhotos(preparees.map((p) => ({ id: crypto.randomUUID(), ...p })))
  const voix = r.voix && (await envoyerFichier(r.voix))
  const video = r.video && (await envoyerFichier(r.video))
  const { data, error } = await supabase.rpc('partager_recit', {
    p_titre: r.titre,
    p_texte: r.texte,
    p_photos: photos.map((p) => p.url),
    ...(voix && { p_voix: voix }),
    ...(video && { p_video: video }),
    ...(r.ancrage && { p_lieu: r.ancrage.lieu, p_zone: r.ancrage.zone }),
    ...(r.emotion && { p_emotion: r.emotion }),
    p_evocation: r.evocation,
    ...(r.couche &&
      ('sondage' in r.couche
        ? {
            p_question: r.couche.sondage.question,
            p_choix: r.couche.sondage.choix,
            p_officiel: r.couche.sondage.officiel,
          }
        : {
            p_enigme: r.couche.enigme.question,
            p_reponses: r.couche.enigme.reponses,
            p_bonne: r.couche.enigme.bonne,
          })),
  })
  if (error) throw error
  return chaine(data)
}

// Une émotion sur un récit, ou `null` pour retirer la mienne (migration 630).
export async function reagirAuRecit(id: string, emotion: CleReaction | null) {
  const { error } = await supabase.rpc('reagir_au_recit', {
    p_recit: id,
    ...(emotion && { p_emotion: emotion }),
  })
  if (error) throw error
}

export async function voter(id: string, choix: number) {
  const { data, error } = await supabase.rpc('voter', { p_recit: id, p_choix: choix })
  if (error) throw error
  return liste(nombre)(objet(data).voix)
}

export async function repondreEnigme(id: string, reponse: string) {
  const { data, error } = await supabase.rpc('repondre_enigme_du_recit', {
    p_recit: id,
    p_reponse: reponse,
  })
  if (error) throw error
  const v = objet(data)
  return { juste: booleen(v.juste), reponse: chaine(v.reponse), xp: nombre(v.xp) }
}

export async function retirer(id: string) {
  const { error } = await supabase.rpc('retirer_recit', { p_recit: id })
  if (error) throw error
}

// Le Campement en direct (mig 625) : l'écoute partagée avec le tchat du Registre.
export { ecouterCampement } from '@/shared/supabase/campement'

// Les commentaires d'un récit (mig 655) : le même carnet qu'un lieu ou qu'une mise à jour.
export async function fetchCarnetDuRecit(id: string) {
  const { data, error } = await supabase.rpc('carnet_du_recit', { p_id: id })
  if (error) throw error
  return lireCarnet(data)
}

// Écrire sous un récit : les photos partent d'abord dans mon dossier, puis le mot.
export async function ecrireSousRecit(
  id: string,
  texte: string,
  photos: PhotoAEnvoyer[],
  parent: number | null,
) {
  const images = photos.length > 0 ? await envoyerPhotos(photos) : []
  const { error } = await supabase.rpc('ecrire_sous_recit', {
    p_id: id,
    p_texte: texte,
    p_images: images.map((i) => ({ url: i.url })),
    ...(parent !== null && { p_parent: parent }),
  })
  if (error) throw error
}

export async function basculerCoeurMotRecit(mot: number) {
  const { error } = await supabase.rpc('basculer_coeur_mot_recit', { p_id: mot })
  if (error) throw error
}

export async function effacerMotRecit(mot: number) {
  const { error } = await supabase.rpc('effacer_mot_recit', { p_id: mot })
  if (error) throw error
}
