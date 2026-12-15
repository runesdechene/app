/**
 * QUOI     — les récits du Campement reliés à une zone, pour la carte (migration 619) : leur titre,
 *            leur conteur, le coin où ils sont posés.
 * POURQUOI — la base rend déjà le coin arrondi (~5 km), jamais le lieu ; tant que le Campement est
 *            fermé, elle ne les rend qu'à l'équipe.
 */
import { chaine, liste, nombre, objet, ouNull } from '@/shared/lib/lire'
import { supabase } from '@/shared/supabase/client'

export type RecitSurLaCarte = {
  id: string
  titre: string
  zone: string
  lat: number
  lng: number
  auteur: { nom: string; avatar: string | null }
}

export const lireRecitsSurLaCarte = liste((v): RecitSurLaCarte => {
  const r = objet(v)
  const a = objet(r.auteur)
  return {
    id: chaine(r.id),
    titre: chaine(r.titre),
    zone: chaine(r.zone),
    lat: nombre(r.lat),
    lng: nombre(r.lng),
    auteur: { nom: chaine(a.nom), avatar: ouNull(chaine)(a.avatar) },
  }
})

export async function fetchRecitsSurLaCarte() {
  const { data, error } = await supabase.rpc('recits_sur_la_carte')
  if (error) throw error
  return lireRecitsSurLaCarte(data)
}
