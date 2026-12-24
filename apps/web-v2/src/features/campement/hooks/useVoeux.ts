/**
 * QUOI     — les vœux du sapin et mes gestes (accrocher, décrocher, réagir).
 * POURQUOI — le cache de TanStack Query : chaque geste relit le sapin ; ma réaction se pose aussitôt
 *            (`choisir`), la base confirme ensuite.
 */
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { choisir, type CleReaction } from '@/shared/lib/emotions'
import { accrocherVoeu, decrocherVoeu, fetchVoeux, reagirAuVoeu, type Voeu } from '../api/voeux'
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
  const reagir = useMutation({
    mutationFn: ({ id, emotion }: { id: string; emotion: CleReaction | null }) =>
      reagirAuVoeu(id, emotion),
    onMutate: ({ id, emotion }) => {
      queryClient.setQueryData<Voeu[]>(voeuxKey, (voeux) =>
        voeux?.map((v) => (v.id === id ? { ...v, emotions: choisir(v.emotions, emotion) } : v)),
      )
    },
    onSettled: relire,
  })
  return { accrocher, decrocher, reagir }
}
