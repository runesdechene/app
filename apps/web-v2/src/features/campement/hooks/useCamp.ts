/**
 * QUOI     — la page « Le camp » et ses gestes : réagir à une nouvelle ; poser, retirer son mot, réagir
 *            au mot d'un autre.
 * POURQUOI — le camp est en direct (`useCampement` l'écoute) ; il se relit aussi chaque minute, pour
 *            ce que la base ne signale pas (un lieu ajouté, qui passe hors ligne). Chaque lecture
 *            compte comme un passage. Ma réaction compte tout de suite ; la base relue ensuite fait foi.
 */
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { choisir, type CleReaction } from '@/shared/lib/emotions'
import { fetchCamp, poserMot, reagirAuFait, reagirAuMot, retirerMot } from '../api/camp'
import type { Camp, Nouvelle, Present } from '../api/lireCamp'
import { campementKey } from './useCampement'

// Sous la clé du Campement : un récit partagé ou retiré fait relire le camp aussi.
export const campKey = [...campementKey, 'camp'] as const

// `null` tant qu'il n'est pas lu, ou s'il est fermé à cette personne.
export function useCamp() {
  const { data } = useQuery({ queryKey: campKey, queryFn: fetchCamp, refetchInterval: 60_000 })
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

export function useGestesDuMot() {
  const queryClient = useQueryClient()
  const relire = () => queryClient.invalidateQueries({ queryKey: campKey })
  const poser = useMutation({ mutationFn: poserMot, onSettled: relire })
  const retirer = useMutation({ mutationFn: retirerMot, onSettled: relire })
  const reaction = useMutation({
    mutationFn: (r: { auteur: string; emotion: CleReaction | null }) =>
      reagirAuMot(r.auteur, r.emotion),
    onMutate: ({ auteur, emotion }) => {
      const suivre = (p: Present) =>
        p.id === auteur && p.mot
          ? { ...p, mot: { ...p.mot, emotions: choisir(p.mot.emotions, emotion) } }
          : p
      queryClient.setQueryData<Camp>(campKey, (c) =>
        c && !c.bientot ? { ...c, presents: c.presents.map(suivre) } : c,
      )
    },
    onSettled: relire,
  })
  const reagir = (auteur: string, emotion: CleReaction | null) => {
    reaction.mutate({ auteur, emotion })
  }
  return { poser, retirer, reagir }
}
