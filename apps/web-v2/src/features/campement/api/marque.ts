/**
 * QUOI     — les annonces de la marque publiées dans l'appli (Hub, table `announcements`) : le cap
 *            (la dernière « direction », migration 668) et les nouveautés, marque et appli.
 * POURQUOI — la tente du camp les montre (maquette « Marque-tente », 22/12) ; il n'y a qu'une
 *            direction en cours à la fois : la plus récente est le cap (Uriel, 22/12).
 * ATTENTION — la lecture passe par la règle « publiée » de la table (anon et membres).
 */
import {
  lireEmotions,
  lireReacteur,
  type CleReaction,
  type Emotions,
  type Reacteur,
} from '@/shared/lib/emotions'
import { liste, objet } from '@/shared/lib/lire'
import { supabase } from '@/shared/supabase/client'

export type AnnonceDeLaMarque = {
  id: string
  sorte: 'direction' | 'marque' | 'app'
  titre: string
  texte: string
  image: string | null
  quand: string
  lien: { libelle: string; url: string } | null
  auteur: { id: string; nom: string; avatar: string | null } | null
}

const COMBIEN = 12

export async function fetchAnnoncesDeLaMarque(): Promise<AnnonceDeLaMarque[]> {
  const { data, error } = await supabase
    .from('announcements')
    .select(
      'id, type, title, body, cover_image, published_at, cta_label, cta_url, auteur:users!announcements_created_by_fkey(id, display_name, first_name, avatar_url)',
    )
    .eq('status', 'published')
    .eq('channels->>app', 'published')
    .not('published_at', 'is', null)
    .order('published_at', { ascending: false })
    .limit(COMBIEN)
  if (error) throw error
  return data.map((a) => ({
    id: a.id,
    sorte: a.type === 'direction' ? 'direction' : a.type === 'app' ? 'app' : 'marque', // un motif (« produit ») est de la marque
    titre: a.title.trim(),
    texte: a.body,
    image: a.cover_image,
    quand: a.published_at,
    lien: a.cta_url ? { libelle: a.cta_label ?? 'En savoir plus', url: a.cta_url } : null,
    auteur: a.auteur && {
      id: a.auteur.id,
      nom: a.auteur.display_name ?? a.auteur.first_name ?? 'Runes de Chêne',
      avatar: a.auteur.avatar_url,
    },
  }))
}

// Le cap, puis les nouveautés sous lui.
export function rangerLaTente(annonces: AnnonceDeLaMarque[]) {
  return {
    cap: annonces.find((a) => a.sorte === 'direction') ?? null,
    nouveautes: annonces.filter((a) => a.sorte !== 'direction'),
  }
}

// Les réactions à une annonce (migration 669) : qui, combien de chaque, et la mienne.
export type ReactionsDeLAnnonce = { emotions: Emotions; personnes: Reacteur[] }

export async function fetchReactionsALAnnonce(id: string): Promise<ReactionsDeLAnnonce> {
  const { data, error } = await supabase.rpc('reactions_a_l_annonce', { p_annonce: id })
  if (error) throw error
  const r = objet(data)
  return {
    emotions: lireEmotions(r.emotions, r.mienne),
    personnes: liste(lireReacteur)(r.reactions),
  }
}

// Sans émotion : retirer la mienne.
export async function reagirALAnnonce(id: string, cle: CleReaction | null): Promise<void> {
  const { error } = await supabase.rpc('reagir_a_l_annonce', {
    p_annonce: id,
    ...(cle && { p_emotion: cle }),
  })
  if (error) throw error
}
