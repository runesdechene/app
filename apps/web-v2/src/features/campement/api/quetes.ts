/**
 * QUOI     — le tableau de quêtes du camp (migration 652) : le lire, les archives, lancer ou modifier
 *            ma quête, la retirer, son bilan et son souvenir. Son camp de base (mig 661) : le
 *            rendez-vous, « J'en suis », et « On s'organise », le même carnet que sous un récit.
 * POURQUOI — rien n'est supposé : chaque champ est prouvé. Les fichiers partent dans mon dossier du
 *            seau, comme ceux des récits.
 */
import { lireCarnet, lirePersonne, type Personne } from '@/shared/lib/carnet'
import { booleen, chaine, liste, nombre, objet, ouNull } from '@/shared/lib/lire'
import { preparerPhoto, type PhotoAEnvoyer } from '@/shared/lib/photo'
import { supabase } from '@/shared/supabase/client'
import { envoyerPhotos } from '@/shared/supabase/photos'
import { envoyerFichier } from './campement'

const QUANDS = ['jour', 'limite', 'periode'] as const
export type Quand = (typeof QUANDS)[number]
export type Issue = 'reussie' | 'echouee'
// Le rendez-vous, fixé par l'auteur ; le jour reste celui de la quête.
export type RendezVous = { heure: string | null; lieu: string | null; mot: string | null }

export type Quete = {
  id: string
  titre: string
  description: string | null
  photo: string | null
  quand: Quand | null
  debut: string | null // AAAA-MM-JJ
  finSaisie: string | null // la fin d'une période
  fin: string // le dernier jour au tableau
  issue: Issue | null
  souvenir: string | null
  marque: boolean
  cree: string // quand elle a été posée
  mienne: boolean
  auteur: { id: string; nom: string; avatar: string | null }
  rdv: RendezVous
  partants: Personne[]
  enSuis: boolean
  mots: number
}

export type Tableau = { quetes: Quete[]; bilan: Quete | null }

export type QueteAPoser = {
  id: string | null
  titre: string
  description: string
  photo: File | string | null // un fichier neuf, ou l'adresse déjà envoyée
  quand: Quand | null
  debut: string | null
  fin: string | null
  rdv: RendezVous
}

function quand(v: unknown): Quand | null {
  return QUANDS.find((q) => q === v) ?? null
}

function issue(v: unknown): Issue | null {
  return v === 'reussie' || v === 'echouee' ? v : null
}

export function lireQuete(v: unknown): Quete {
  const q = objet(v)
  const a = objet(q.auteur)
  return {
    id: chaine(q.id),
    titre: chaine(q.titre),
    description: ouNull(chaine)(q.description),
    photo: ouNull(chaine)(q.photo),
    quand: quand(q.quand),
    debut: ouNull(chaine)(q.debut),
    finSaisie: ouNull(chaine)(q.fin_saisie),
    fin: chaine(q.fin),
    issue: issue(q.issue),
    souvenir: ouNull(chaine)(q.souvenir),
    marque: booleen(q.marque),
    cree: chaine(q.cree_le),
    mienne: booleen(q.mienne),
    auteur: { id: chaine(a.id), nom: chaine(a.nom), avatar: ouNull(chaine)(a.avatar) },
    rdv: {
      heure: ouNull(chaine)(q.rdv_heure),
      lieu: ouNull(chaine)(q.rdv_lieu),
      mot: ouNull(chaine)(q.rdv_mot),
    },
    partants: liste(lirePersonne)(q.partants),
    enSuis: booleen(q.en_suis),
    mots: nombre(q.mots),
  }
}

export async function fetchTableau(): Promise<Tableau> {
  const { data, error } = await supabase.rpc('tableau_des_quetes')
  if (error) throw error
  const t = objet(data)
  return { quetes: liste(lireQuete)(t.quetes), bilan: ouNull(lireQuete)(t.bilan) }
}

export async function fetchArchives(): Promise<Quete[]> {
  const { data, error } = await supabase.rpc('archives_des_quetes')
  if (error) throw error
  return liste(lireQuete)(data)
}

async function envoyerPhoto(fichier: File) {
  const preparee = await preparerPhoto(fichier)
  const [envoyee] = await envoyerPhotos([{ id: crypto.randomUUID(), ...preparee }])
  if (!envoyee) throw new Error('Photo non envoyée')
  return envoyee.url
}

export async function poserQuete(q: QueteAPoser): Promise<string> {
  const photo = q.photo instanceof File ? await envoyerPhoto(q.photo) : q.photo
  // Ce qui manque ne part pas : la base le prend pour nul.
  const { data, error } = await supabase.rpc('poser_quete', {
    p_titre: q.titre,
    ...(q.id && { p_id: q.id }),
    ...(q.description && { p_description: q.description }),
    ...(photo && { p_photo: photo }),
    ...(q.debut && q.quand && { p_quand: q.quand, p_debut: q.debut }),
    ...(q.debut && q.quand === 'periode' && q.fin && { p_fin: q.fin }),
  })
  if (error) throw error
  const id = chaine(data)
  await fixerRendezVous(id, q.rdv)
  return id
}

// Un champ vide efface sa part du rendez-vous ; les partants sont prévenus d'un vrai changement.
async function fixerRendezVous(id: string, rdv: RendezVous) {
  const { error } = await supabase.rpc('fixer_rendez_vous', {
    p_id: id,
    ...(rdv.heure && { p_heure: rdv.heure }),
    ...(rdv.lieu && { p_lieu: rdv.lieu }),
    ...(rdv.mot && { p_mot: rdv.mot }),
  })
  if (error) throw error
}

export async function basculerPartant(id: string) {
  const { error } = await supabase.rpc('basculer_partant', { p_id: id })
  if (error) throw error
}

// « On s'organise » : le carnet d'une quête, copié de celui d'un récit (mig 655).
export async function fetchCarnetDeQuete(id: string) {
  const { data, error } = await supabase.rpc('carnet_de_quete', { p_id: id })
  if (error) throw error
  return lireCarnet(data)
}

export async function ecrireSousQuete(
  id: string,
  texte: string,
  photos: PhotoAEnvoyer[],
  parent: number | null,
) {
  const images = photos.length > 0 ? await envoyerPhotos(photos) : []
  const { error } = await supabase.rpc('ecrire_sous_quete', {
    p_id: id,
    p_texte: texte,
    p_images: images.map((i) => ({ url: i.url })),
    ...(parent !== null && { p_parent: parent }),
  })
  if (error) throw error
}

export async function basculerCoeurMotQuete(mot: number) {
  const { error } = await supabase.rpc('basculer_coeur_mot_quete', { p_id: mot })
  if (error) throw error
}

export async function effacerMotQuete(mot: number) {
  const { error } = await supabase.rpc('effacer_mot_quete', { p_id: mot })
  if (error) throw error
}

export async function retirerQuete(id: string) {
  const { error } = await supabase.rpc('retirer_quete', { p_id: id })
  if (error) throw error
}

export async function bilanDeQuete(id: string, i: Issue) {
  const { error } = await supabase.rpc('bilan_de_quete', { p_id: id, p_issue: i })
  if (error) throw error
}

// Une photo se prépare comme celles des récits ; une vidéo, une voix partent telles quelles.
export async function souvenirDeQuete(id: string, fichier: File) {
  const url = fichier.type.startsWith('image/')
    ? await envoyerPhoto(fichier)
    : await envoyerFichier(fichier)
  const { error } = await supabase.rpc('souvenir_de_quete', { p_id: id, p_souvenir: url })
  if (error) throw error
}
