/**
 * QUOI     — « Gautier écrit… » : qui tape dans un canal du Registre, en direct (migration 640).
 *            Rien ne se stocke : un signal `ecrit` sur le sujet privé `ecrit:<canal>`, avec
 *            l'identifiant de qui écrit, renvoyé tant qu'il tape.
 * POURQUOI — Uriel, 17/12 : tout ce qui manque à une vraie messagerie. Privé : seul qui peut lire
 *            le canal l'entend (le camp est réservé).
 * ATTENTION — supabase-js rend le même canal pour un même sujet, et le Registre peut être ouvert
 *            deux fois (Messages reste monté derrière le camp) : une écoute partagée par sujet.
 */
import type { RealtimeChannel } from '@supabase/supabase-js'
import { objet } from '@/shared/lib/lire'
import { supabase } from '@/shared/supabase/client'
import type { Canal } from './lireRegistre'

type Ecoute = { canal: RealtimeChannel; ecouteurs: Set<(id: string) => void> }
const ecoutes = new Map<string, Ecoute>()

// Rend de quoi arrêter d'écouter.
export function ecouterQuiEcrit(canal: Canal, ecrit: (id: string) => void): () => void {
  const sujet = `ecrit:${canal}`
  let ecoute = ecoutes.get(sujet)
  if (!ecoute) {
    const ecouteurs = new Set<(id: string) => void>()
    ecoute = {
      ecouteurs,
      canal: supabase
        .channel(sujet, { config: { private: true } })
        .on('broadcast', { event: 'ecrit' }, ({ payload }) => {
          const id = objet(payload).id
          if (typeof id === 'string') for (const f of ecouteurs) f(id)
        })
        .subscribe(),
    }
    ecoutes.set(sujet, ecoute)
  }
  ecoute.ecouteurs.add(ecrit)
  const fin = ecoute
  return () => {
    fin.ecouteurs.delete(ecrit)
    if (fin.ecouteurs.size > 0) return
    void supabase.removeChannel(fin.canal)
    ecoutes.delete(sujet)
  }
}

// Prévenir le canal que j'écris. Sans écoute ouverte (le canal n'est pas lu), rien ne part.
export function direQueJEcris(canal: Canal, id: string) {
  void ecoutes
    .get(`ecrit:${canal}`)
    ?.canal.send({ type: 'broadcast', event: 'ecrit', payload: { id } })
}
