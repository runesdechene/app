/**
 * QUOI     — les commentaires d'un récit (mig 655) : les lire, y écrire (un mot, une réponse, des
 *            photos), aimer un mot (un par personne), effacer le sien.
 * POURQUOI — le même contrat que le carnet d'une mise à jour (`useCarnetDeMiseAJour`) : le cœur
 *            bascule tout de suite, tout se relit quand la base a répondu.
 */
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { basculerCoeur, type Carnet } from '@/shared/lib/carnet'
import type { Ecrit } from '@/shared/ui/EcrireAuCarnet'
import {
  basculerCoeurMotRecit,
  ecrireSousRecit,
  effacerMotRecit,
  fetchCarnetDuRecit,
} from '../api/campement'
import { campementKey } from './useCampement'

const carnetKey = (id: string) => [...campementKey, 'recit', id, 'carnet'] as const

export function useCarnetDuRecit(id: string) {
  const queryClient = useQueryClient()
  const carnet = useQuery({ queryKey: carnetKey(id), queryFn: () => fetchCarnetDuRecit(id) }).data
  const relire = () => void queryClient.invalidateQueries({ queryKey: carnetKey(id) })

  const ecrire = useMutation({
    mutationFn: ({ texte, photos, parent }: Ecrit) => ecrireSousRecit(id, texte, photos, parent),
    onSuccess: relire,
  })

  const aimer = useMutation({
    mutationFn: basculerCoeurMotRecit,
    onMutate: async (mot) => {
      await queryClient.cancelQueries({ queryKey: carnetKey(id) })
      queryClient.setQueryData<Carnet | null>(carnetKey(id), (c) => (c ? basculerCoeur(c, mot) : c))
    },
    onSettled: relire,
  })

  const effacer = useMutation({ mutationFn: effacerMotRecit, onSuccess: relire })

  return {
    carnet,
    ecrire,
    aimer: (mot: number) => {
      aimer.mutate(mot)
    },
    effacer: (mot: number) => {
      effacer.mutate(mot)
    },
  }
}
