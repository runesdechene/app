/**
 * QUOI     — le Campement et Supabase (migration 613) : lire le fil ou l'archive, partager un
 *            récit (photos et voix d'abord envoyées), lever sa chope, retirer un récit.
 * POURQUOI — chaque geste passe par une fonction de la base, qui lit `auth.uid()`, vérifie qu'on
 *            est Porteur et que les fichiers sont bien dans son dossier.
 */
import { booleen, chaine, liste, nombre, objet, ouNull } from '@/shared/lib/lire'
import { preparerPhoto } from '@/shared/lib/photo'
import { supabase } from '@/shared/supabase/client'
import { envoyerPhotos } from '@/shared/supabase/photos'
import type { CleEmotion } from '../lib/emotions'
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
  titre: string
  texte: string
  photos: File[]
  voix: Blob | null
  video: File | null
  emotion: CleEmotion | null
  evocation: string
  // Par-dessus, un sondage ou une énigme (la bonne réponse : son rang, de 1 à n).
  couche:
    | { sondage: { question: string; choix: string[] } }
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
        ? { p_question: r.couche.sondage.question, p_choix: r.couche.sondage.choix }
        : {
            p_enigme: r.couche.enigme.question,
            p_reponses: r.couche.enigme.reponses,
            p_bonne: r.couche.enigme.bonne,
          })),
  })
  if (error) throw error
  return chaine(data)
}

export async function leverChope(id: string) {
  const { data, error } = await supabase.rpc('lever_chope', { p_recit: id })
  if (error) throw error
  return nombre(objet(data).chopes)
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

// Prévient à chaque changement au Campement (mig 625) : la base diffuse un signal vide sur le
// sujet `campement`, on relit alors par les fonctions habituelles. Rend de quoi arrêter d'écouter.
export function ecouterCampement(changement: () => void): () => void {
  const canal = supabase
    .channel('campement')
    .on('broadcast', { event: 'bouge' }, changement)
    .subscribe()
  return () => {
    void supabase.removeChannel(canal)
  }
}
