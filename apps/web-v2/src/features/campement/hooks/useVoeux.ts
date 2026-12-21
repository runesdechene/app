/**
 * QUOI     — les vœux du sapin et mes gestes (accrocher, décrocher).
 * POURQUOI — le cache de TanStack Query : chaque geste relit le sapin.
 */
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { accrocherVoeu, decrocherVoeu, fetchVoeux } from '../api/voeux'
import { campementKey } from './useCampement'

const voeuxKey = [...campementKey, 'voeux'] as const

export function useVoeux(actif = true) {
  return useQuery({ queryKey: voeuxKey, queryFn: fetchVoeux, enabled: actif }).data ?? null
}

export function useGestesDuSapin() {
  const queryClient = useQueryClient()
  const relire = () => queryClient.invalidateQueries({ queryKey: voeuxKey })
  const accrocher = useMutation({ mutationFn: accrocherVoeu, onSuccess: relire })
  const decrocher = useMutation({ mutationFn: decrocherVoeu, onSuccess: relire })
  return { accrocher, decrocher }
}
