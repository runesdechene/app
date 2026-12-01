/**
 * QUOI     — les suites du Hub (Bienvenue, Bienvenue du stand, Après le premier achat) : les lire, les activer,
 *            ajouter un e-mail, changer son jour (RPC des mig 551 et 552).
 * POURQUOI — Écho ne tient que ce dont il a besoin, avec ses propres types. Un e-mail de suite est une lettre
 *            comme une autre : il s'écrit dans l'éditeur, sous son numéro.
 */
import { EXEMPLES, PALETTES } from '@runes/missives'
import { supabase } from '@/shared/supabase/client'

export type CleSuite = 'bienvenue' | 'stand' | 'apres_achat'

export type Etape = {
  id: number
  /** Le jour depuis l'entrée dans la suite : le jour 0 part une heure après. */
  jour: number
  missiveId: number
  objet: string
  envoyes: number
}

export type Suite = {
  cle: CleSuite
  nom: string
  active: boolean
  enCours: number
  finis: number
  arretes: number
  etapes: Etape[]
}

type SuiteLue = {
  cle: CleSuite
  nom: string
  active: boolean
  en_cours: number
  finis: number
  arretes: number
  etapes: { id: number; jour: number; missive_id: number; objet: string; envoyes: number }[]
}

export async function lireSuites(): Promise<Suite[]> {
  const { data, error } = await supabase.rpc('hub_suites')
  if (error) throw error
  return (data as unknown as SuiteLue[]).map((s) => ({
    cle: s.cle,
    nom: s.nom,
    active: s.active,
    enCours: s.en_cours,
    finis: s.finis,
    arretes: s.arretes,
    etapes: s.etapes.map((e) => ({ id: e.id, jour: e.jour, missiveId: e.missive_id, objet: e.objet, envoyes: e.envoyes })),
  }))
}

/** La base refuse d'activer une suite sans e-mail écrit : son message remonte tel quel. */
export async function activerSuite(cle: CleSuite, active: boolean): Promise<void> {
  const { error } = await supabase.rpc('hub_activer_suite', { p_cle: cle, p_active: active })
  if (error) throw error
}

/** Rend le numéro de la lettre neuve, à ouvrir dans l'éditeur. */
export async function ajouterEtape(cle: CleSuite, jour: number): Promise<number> {
  const { data, error } = await supabase.rpc('hub_ajouter_etape', {
    p_cle: cle,
    p_jour: jour,
    p: { modele: 'missive', contenu: structuredClone(EXEMPLES.missive), couleurs: PALETTES.marque, objet: '', apercu: '' },
  })
  if (error) throw error
  return data
}

export async function reglerEtape(id: number, jour: number): Promise<void> {
  const { error } = await supabase.rpc('hub_regler_etape', { p_id: id, p_jour: jour })
  if (error) throw error
}
