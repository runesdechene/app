/**
 * QUOI     — la page « Le camp » et ses gestes : poser ou retirer son mot, lever sa chope pour un
 *            haut fait, réagir au mot d'un autre, lui répondre au Registre ou en murmure.
 * POURQUOI — le camp est en direct (`useCampement` l'écoute) ; il se relit aussi chaque minute, pour
 *            ceux qui passent hors ligne, ce que la base ne signale pas. Chaque lecture compte
 *            comme un passage au coin du feu. La chope compte tout de suite
 *            (on trinque autant qu'on veut) ; la base relue ensuite fait foi.
 */
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { registreKey } from '@/shared/lib/cles'
import {
  fetchCamp,
  leverChopeFait,
  poserMot,
  reagirAuMot,
  repondreAuMot,
  repondreAuRegistre,
  retirerMot,
} from '../api/camp'
import type { Camp } from '../api/lireCamp'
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
  const trinquer = useMutation({
    mutationFn: leverChopeFait,
    onMutate: (fait) => {
      queryClient.setQueryData<Camp>(campKey, (c) =>
        c && !c.bientot
          ? {
              ...c,
              hautsFaits: c.hautsFaits.map((h) =>
                h.fait === fait ? { ...h, chopes: h.chopes + 1, leve: true } : h,
              ),
            }
          : c,
      )
    },
    onSettled: relire,
  })
  const poser = useMutation({ mutationFn: poserMot, onSuccess: relire })
  const retirer = useMutation({ mutationFn: retirerMot, onSuccess: relire })
  const reagir = useMutation({ mutationFn: reagirAuMot, onSettled: relire })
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
    reagir,
    repondre,
    auRegistre,
    lever: (fait: string) => {
      trinquer.mutate(fait)
    },
    poser,
    retirer: () => {
      retirer.mutate()
    },
  }
}
