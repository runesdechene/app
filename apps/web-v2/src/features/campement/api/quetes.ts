/**
 * QUOI     — le tableau de quêtes du camp (migration 652) : le lire, les archives, lancer ou modifier
 *            ma quête, la retirer, son bilan et son souvenir.
 * POURQUOI — rien n'est supposé : chaque champ est prouvé. Les fichiers partent dans mon dossier du
 *            seau, comme ceux des récits.
 */
import { booleen, chaine, liste, objet, ouNull } from '@/shared/lib/lire'
import { preparerPhoto } from '@/shared/lib/photo'
import { supabase } from '@/shared/supabase/client'
import { envoyerPhotos } from '@/shared/supabase/photos'
import { envoyerFichier } from './campement'

const QUANDS = ['jour', 'limite', 'periode'] as const
export type Quand = (typeof QUANDS)[number]
export type Issue = 'reussie' | 'echouee'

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
  return chaine(data)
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
