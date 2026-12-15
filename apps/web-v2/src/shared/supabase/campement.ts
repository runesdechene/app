/**
 * QUOI     — le Campement en direct (migrations 625, 626) : à chaque changement au camp (un mot, une
 *            réaction, un récit, un message du tchat), la base diffuse un signal vide sur le sujet
 *            `campement` ; on relit alors par les fonctions habituelles.
 * POURQUOI — le camp et le Registre l'écoutent tous deux. supabase-js rend le même canal pour un même
 *            sujet : une seule écoute, partagée, qui prévient chacun et se ferme avec le dernier.
 */
import type { RealtimeChannel } from '@supabase/supabase-js'
import { supabase } from './client'

const ecouteurs = new Set<() => void>()
let canal: RealtimeChannel | null = null

// Rend de quoi arrêter d'écouter.
export function ecouterCampement(changement: () => void): () => void {
  ecouteurs.add(changement)
  canal ??= supabase
    .channel('campement')
    .on('broadcast', { event: 'bouge' }, () => {
      for (const ecouteur of ecouteurs) ecouteur()
    })
    .subscribe()
  return () => {
    ecouteurs.delete(changement)
    if (ecouteurs.size > 0 || !canal) return
    void supabase.removeChannel(canal)
    canal = null
  }
}
