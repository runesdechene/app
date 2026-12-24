/**
 * QUOI     — les annonces de la marque publiées dans l'appli, la plus récente d'abord.
 *            Et les réactions à l'une d'elles (le cap, migration 669).
 * POURQUOI — le cache de TanStack Query : la tente et la bande des nouvelles lisent la même liste.
 */
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { choisir, type CleReaction } from '@/shared/lib/emotions'
import {
  fetchAnnoncesDeLaMarque,
  fetchReactionsALAnnonce,
  reagirALAnnonce,
  type ReactionsDeLAnnonce,
} from '../api/marque'
import { campementKey } from './useCampement'

export function useMarque() {
  return (
    useQuery({ queryKey: [...campementKey, 'marque'], queryFn: fetchAnnoncesDeLaMarque }).data ?? []
  )
}

// Les réactions à une annonce : ma réaction se pose aussitôt (`choisir`), la base confirme ensuite.
export function useReactionsALAnnonce(id: string) {
  const client = useQueryClient()
  const cle = [...campementKey, 'marque', id, 'reactions']
  const lecture = useQuery({ queryKey: cle, queryFn: () => fetchReactionsALAnnonce(id) })
  const reagir = useMutation({
    mutationFn: (emotion: CleReaction | null) => reagirALAnnonce(id, emotion),
    onMutate: (emotion) => {
      client.setQueryData<ReactionsDeLAnnonce>(
        cle,
        (r) => r && { ...r, emotions: choisir(r.emotions, emotion) },
      )
    },
    onSettled: () => client.invalidateQueries({ queryKey: cle }),
  })
  return { reactions: lecture.data, reagir: reagir.mutate }
}
