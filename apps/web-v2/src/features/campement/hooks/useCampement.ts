/**
 * QUOI     — le fil du Campement (les récits des 7 derniers jours, ou la porte), et les gestes sur
 *            un récit : lever sa chope, voter à son sondage, le retirer (le sien).
 * POURQUOI — la chope compte tout de suite dans le fil (on trinque autant qu'on veut) ; la base
 *            relue ensuite fait foi, pour le fil comme pour l'archive (`campementKey` les couvre).
 */
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { fetchCampement, leverChope, retirer, voter } from '../api/campement'
import type { Campement } from '../api/lireCampement'

export const campementKey = ['campement'] as const

export function useCampement() {
  const campement = useQuery({ queryKey: campementKey, queryFn: () => fetchCampement() })
  return { campement: campement.data, erreur: campement.isError }
}

export function useGestesDuRecit() {
  const queryClient = useQueryClient()
  const relire = () => void queryClient.invalidateQueries({ queryKey: campementKey })
  const trinquer = useMutation({
    mutationFn: leverChope,
    onMutate: (id) => {
      queryClient.setQueryData<Campement>(campementKey, (c) =>
        c?.porteur
          ? {
              ...c,
              recits: c.recits.map((r) =>
                r.id === id ? { ...r, chopes: r.chopes + 1, leve: true } : r,
              ),
            }
          : c,
      )
    },
    onSettled: relire,
  })
  const enlever = useMutation({ mutationFn: retirer, onSuccess: relire })
  const vote = useMutation({
    mutationFn: ({ id, choix }: { id: string; choix: number }) => voter(id, choix),
    onSettled: relire,
  })
  return {
    lever: (id: string) => {
      trinquer.mutate(id)
    },
    voter: (id: string, choix: number) => {
      vote.mutate({ id, choix })
    },
    retirer: (id: string) => {
      enlever.mutate(id)
    },
  }
}
