/**
 * QUOI     — qui regarde : son identifiant, s'il est admin, et s'il est dans l'essai du Campement
 *            (l'équipe et ses testeurs, mig 621).
 * POURQUOI — la fiche d'un lieu (supprimer, se fêter soi-même), le scanner, l'entrée et la coquille
 *            (le Campement, fermé pendant l'essai) en ont besoin. La base revérifie toujours.
 */
import { objet } from '@/shared/lib/lire'
import { supabase } from './client'

// Le rôle voyage dans le jeton (mig 179). Sans session, elle lève.
export async function fetchMoi() {
  const { data, error } = await supabase.auth.getSession()
  if (error) throw error
  const user = data.session?.user
  if (!user) throw new Error('sans session')
  const essai = await supabase.rpc('canal_du_camp')
  if (essai.error) throw essai.error
  return {
    id: user.id,
    admin: objet(user.app_metadata).user_role === 'admin',
    essaiDuCamp: essai.data,
  }
}
