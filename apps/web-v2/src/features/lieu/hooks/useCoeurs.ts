/**
 * QUOI     — les réactions d'un lieu (mig 675) : les lire, et poser la mienne.
 * POURQUOI — une réaction par compte, comme sur un récit ou un message (Uriel, 24/12) : elle se pose
 *            tout de suite (`choisir`), la base confirme ensuite.
 */
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { choisir, type CleReaction } from '@/shared/lib/emotions'
import { cheminsKey, coeursDuLieuKey } from '@/shared/lib/cles'
import { fetchCoeurs, reagirAuLieu, type ReactionsDuLieu } from '../api/lieu'

export function useCoeurs(id: string) {
  const queryClient = useQueryClient()
  const cle = coeursDuLieuKey(id)
  const coeurs = useQuery({ queryKey: cle, queryFn: () => fetchCoeurs(id) }).data ?? null

  const mutation = useMutation({
    mutationFn: (emotion: CleReaction | null) => reagirAuLieu(id, emotion),
    onMutate: async (emotion) => {
      await queryClient.cancelQueries({ queryKey: cle })
      queryClient.setQueryData<ReactionsDuLieu | null>(
        cle,
        (r) => r && { ...r, emotions: choisir(r.emotions, emotion) },
      )
    },
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: cle })
      // Les réactions de la fiche sont aussi celles de son ajout dans « Sur les chemins » (413).
      void queryClient.invalidateQueries({ queryKey: cheminsKey })
    },
  })

  return { coeurs, reagir: mutation.mutate }
}
