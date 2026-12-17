/**
 * QUOI     — le fil du Campement (les récits des 7 derniers jours, ou la porte), et les gestes sur
 *            un récit : y réagir, voter à son sondage, répondre à son énigme, le retirer.
 * POURQUOI — ma réaction compte tout de suite dans le fil ; la base relue ensuite fait foi, pour le
 *            fil comme pour l'archive (`campementKey` les couvre).
 */
import { useEffect } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  ecouterCampement,
  fetchCampement,
  reagirAuRecit,
  repondreEnigme,
  retirer,
  voter,
} from '../api/campement'
import type { Campement, Recit } from '../api/lireCampement'
import { choisir, type CleReaction } from '@/shared/lib/emotions'

export const campementKey = ['campement'] as const

// En direct : tout changement au Campement relit le fil et le camp (`campKey` est sous `campementKey`).
export function useCampement() {
  const queryClient = useQueryClient()
  useEffect(
    () =>
      ecouterCampement(() => {
        void queryClient.invalidateQueries({ queryKey: campementKey })
      }),
    [queryClient],
  )
  const campement = useQuery({ queryKey: campementKey, queryFn: () => fetchCampement() })
  return { campement: campement.data, erreur: campement.isError }
}

// Les gestes sur un récit : chaque récit prend les siens, le fil comme l'archive.
export function useGestesDuRecit(id: string) {
  const queryClient = useQueryClient()
  const relire = () => void queryClient.invalidateQueries({ queryKey: campementKey })
  const changer = (f: (r: Recit) => Recit) => {
    queryClient.setQueryData<Campement>(campementKey, (c) =>
      c && 'recits' in c ? { ...c, recits: c.recits.map((r) => (r.id === id ? f(r) : r)) } : c,
    )
  }
  const reaction = useMutation({
    mutationFn: (emotion: CleReaction | null) => reagirAuRecit(id, emotion),
    onMutate: (emotion) => {
      changer((r) => ({ ...r, emotions: choisir(r.emotions, emotion) }))
    },
    onSettled: relire,
  })
  const vote = useMutation({ mutationFn: (choix: number) => voter(id, choix), onSettled: relire })
  // Le verdict tout de suite, avant que le fil relu ne le confirme.
  const reponse = useMutation({
    mutationFn: (donnee: string) => repondreEnigme(id, donnee),
    onSuccess: (v, donnee) => {
      changer((r) =>
        r.enigme ? { ...r, enigme: { ...r.enigme, maReponse: donnee, reponse: v.reponse } } : r,
      )
    },
    onSettled: relire,
  })
  const enlever = useMutation({ mutationFn: () => retirer(id), onSuccess: relire })
  return {
    reagir: (emotion: CleReaction | null) => {
      reaction.mutate(emotion)
    },
    voter: (choix: number) => {
      vote.mutate(choix)
    },
    repondre: (donnee: string) => {
      reponse.mutate(donnee)
    },
    retirer: () => {
      enlever.mutate()
    },
  }
}
