/**
 * QUOI     — « On s'organise » sous une quête (mig 661) : le lire, y écrire (un mot, une réponse, des
 *            photos), aimer un mot (un par personne), effacer le sien.
 * POURQUOI — le même contrat que les commentaires d'un récit (`useCarnetDuRecit`) ; écrire relit
 *            aussi le tableau, qui compte les mots.
 */
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { basculerCoeur, type Carnet } from '@/shared/lib/carnet'
import type { Ecrit } from '@/shared/ui/EcrireAuCarnet'
import {
  basculerCoeurMotQuete,
  ecrireSousQuete,
  effacerMotQuete,
  fetchCarnetDeQuete,
} from '../api/quetes'
import { quetesKey } from './useQuetes'

const carnetKey = (id: string) => [...quetesKey, id, 'carnet'] as const

export function useCarnetDeQuete(id: string) {
  const queryClient = useQueryClient()
  const carnet = useQuery({ queryKey: carnetKey(id), queryFn: () => fetchCarnetDeQuete(id) }).data
  const relire = () => void queryClient.invalidateQueries({ queryKey: quetesKey })

  const ecrire = useMutation({
    mutationFn: ({ texte, photos, parent }: Ecrit) => ecrireSousQuete(id, texte, photos, parent),
    onSuccess: relire,
  })

  const aimer = useMutation({
    mutationFn: basculerCoeurMotQuete,
    onMutate: async (mot) => {
      await queryClient.cancelQueries({ queryKey: carnetKey(id) })
      queryClient.setQueryData<Carnet | null>(carnetKey(id), (c) => (c ? basculerCoeur(c, mot) : c))
    },
    onSettled: relire,
  })

  const effacer = useMutation({ mutationFn: effacerMotQuete, onSuccess: relire })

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
