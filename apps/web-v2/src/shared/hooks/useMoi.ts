/**
 * QUOI     — qui regarde : son identifiant, et s'il est admin (`fetchMoi`), lu une fois.
 * POURQUOI — l'interface change selon qui la lit ; la base revérifie toujours.
 */
import { useQuery } from '@tanstack/react-query'
import { fetchMoi } from '@/shared/supabase/moi'

export function useMoi() {
  return useQuery({ queryKey: ['moi', 'droits'], queryFn: fetchMoi, staleTime: Infinity }).data
}
