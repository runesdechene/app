/**
 * QUOI     — la page « Le camp » et ses gestes : poser ou retirer son mot, réagir à un haut fait
 *            ou au mot d'un autre, lui répondre au Registre ou en murmure.
 * POURQUOI — le camp est en direct (`useCampement` l'écoute) ; il se relit aussi chaque minute, pour
 *            ceux qui passent hors ligne, ce que la base ne signale pas. Chaque lecture compte
 *            comme un passage au coin du feu. Ma réaction compte tout de suite ; la base relue
 *            ensuite fait foi.
 */
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { registreKey } from '@/shared/lib/cles'
import {
  fetchCamp,
  poserMot,
  reagirAuFait,
  reagirAuMot,
  repondreAuMot,
  repondreAuRegistre,
  retirerMot,
} from '../api/camp'
import type { Camp } from '../api/lireCamp'
import { choisir, type CleReaction } from '@/shared/lib/emotions'
import { campementKey } from './useCampement'

// Sous la clé du Campement : un récit partagé ou retiré fait relire le camp aussi.
export const campKey = [...campementKey, 'camp'] as const

export function useCamp() {
  const camp = useQuery({ queryKey: campKey, queryFn: fetchCamp, refetchInterval: 60_000 })
  return { camp: camp.data, erreur: camp.isError }
}

export function useGestesDuCamp() {
  const queryClient = useQueryClient()
  const relire = () => void queryClient.invalidateQueries({ queryKey: campKey })
  const changer = (f: (c: Extract<Camp, { bientot: false }>) => Camp) => {
    queryClient.setQueryData<Camp>(campKey, (c) => (c && !c.bientot ? f(c) : c))
  }
  type Reaction = { cle: string; emotion: CleReaction | null }
  const surUnFait = useMutation({
    mutationFn: (r: Reaction) => reagirAuFait(r.cle, r.emotion),
    onMutate: ({ cle, emotion }) => {
      changer((c) => ({
        ...c,
        hautsFaits: c.hautsFaits.map((h) =>
          h.fait === cle ? { ...h, emotions: choisir(h.emotions, emotion) } : h,
        ),
      }))
    },
    onSettled: relire,
  })
  const surUnMot = useMutation({
    mutationFn: (r: Reaction) => reagirAuMot(r.cle, r.emotion),
    onMutate: ({ cle, emotion }) => {
      changer((c) => ({
        ...c,
        coin: c.coin.map((p) =>
          p.id === cle ? { ...p, emotions: choisir(p.emotions, emotion) } : p,
        ),
      }))
    },
    // Ma réponse au Registre montre mon émotion sur le mot : elle suit.
    onSettled: () => {
      relire()
      void queryClient.invalidateQueries({ queryKey: registreKey })
    },
  })
  const poser = useMutation({ mutationFn: poserMot, onSuccess: relire })
  const retirer = useMutation({ mutationFn: retirerMot, onSuccess: relire })
  const repondre = useMutation({ mutationFn: repondreAuMot })
  // La réponse se lit au Registre, et se compte sous le mot.
  const auRegistre = useMutation({
    mutationFn: repondreAuRegistre,
    onSuccess: () => {
      relire()
      void queryClient.invalidateQueries({ queryKey: registreKey })
    },
  })
  return {
    repondre,
    auRegistre,
    reagirAuFait: (fait: string, emotion: CleReaction | null) => {
      surUnFait.mutate({ cle: fait, emotion })
    },
    reagirAuMot: (auteur: string, emotion: CleReaction | null) => {
      surUnMot.mutate({ cle: auteur, emotion })
    },
    poser,
    retirer: () => {
      retirer.mutate()
    },
  }
}
