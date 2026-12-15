/**
 * QUOI     — qui regarde : son identifiant, et s'il est admin.
 * POURQUOI — la fiche d'un lieu (supprimer, se fêter soi-même), le scanner et l'entrée (le Campement,
 *            ouvert aux admins seulement pour l'instant) en ont besoin. La base revérifie toujours.
 */
import { objet } from '@/shared/lib/lire'
import { supabase } from './client'

// Le rôle voyage dans le jeton (mig 179). Sans session, elle lève.
export async function fetchMoi() {
  const { data, error } = await supabase.auth.getSession()
  if (error) throw error
  const user = data.session?.user
  if (!user) throw new Error('sans session')
  return { id: user.id, admin: objet(user.app_metadata).user_role === 'admin' }
}
