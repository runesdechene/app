/**
 * QUOI     — la page « Le camp » et son geste : réagir à une nouvelle.
 * POURQUOI — le camp est en direct (`useCampement` l'écoute) ; il se relit aussi chaque minute, pour
 *            ce que la base ne signale pas (un lieu ajouté, qui passe hors ligne). Chaque lecture
 *            compte comme un passage. Ma réaction compte tout de suite ; la base relue ensuite fait foi.
 */
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { choisir, type CleReaction } from '@/shared/lib/emotions'
import { fetchCamp, reagirAuFait } from '../api/camp'
import type { Camp, Nouvelle } from '../api/lireCamp'
import { campementKey } from './useCampement'

// Sous la clé du Campement : un récit partagé ou retiré fait relire le camp aussi.
export const campKey = [...campementKey, 'camp'] as const

// `null` tant qu'il n'est pas lu, ou s'il est fermé à cette personne (un visiteur ne le lit pas).
export function useCamp(lire = true) {
  const { data } = useQuery({
    queryKey: campKey,
    queryFn: fetchCamp,
    refetchInterval: 60_000,
    enabled: lire,
  })
  return data && !data.bientot ? data : null
}

export function useReagirAuFait() {
  const queryClient = useQueryClient()
  const reaction = useMutation({
    mutationFn: (r: { fait: string; emotion: CleReaction | null }) =>
      reagirAuFait(r.fait, r.emotion),
    onMutate: ({ fait, emotion }) => {
      const suivre = (n: Nouvelle) =>
        n.fait === fait ? { ...n, emotions: choisir(n.emotions, emotion) } : n
      queryClient.setQueryData<Camp>(campKey, (c) =>
        c && !c.bientot ? { ...c, nouvelles: c.nouvelles.map(suivre) } : c,
      )
    },
    onSettled: () => void queryClient.invalidateQueries({ queryKey: campKey }),
  })
  return (fait: string, emotion: CleReaction | null) => {
    reaction.mutate({ fait, emotion })
  }
}
