/**
 * QUOI     — le tableau de quêtes, ses archives et mes gestes (lancer, modifier, retirer, bilan,
 *            souvenir, « J'en suis »).
 * POURQUOI — le cache de TanStack Query : chaque geste relit le tableau et les archives.
 */
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  basculerPartant,
  bilanDeQuete,
  fetchArchives,
  fetchTableau,
  poserQuete,
  retirerQuete,
  souvenirDeQuete,
  type Issue,
} from '../api/quetes'
import { campementKey } from './useCampement'

export const quetesKey = [...campementKey, 'quetes'] as const

// Le tableau ne se lit qu'avec un Fragment (mig 668) : sans, on ne le demande pas.
export function useTableau(porteur: boolean) {
  return useQuery({ queryKey: quetesKey, queryFn: fetchTableau, enabled: porteur }).data ?? null
}

export function useArchives() {
  return useQuery({ queryKey: [...quetesKey, 'archives'], queryFn: fetchArchives }).data ?? null
}

export function useGestesDesQuetes() {
  const queryClient = useQueryClient()
  const relire = () => queryClient.invalidateQueries({ queryKey: quetesKey })
  const poser = useMutation({ mutationFn: poserQuete, onSuccess: relire })
  const retirer = useMutation({ mutationFn: retirerQuete, onSuccess: relire })
  const bilan = useMutation({
    mutationFn: (b: { id: string; issue: Issue }) => bilanDeQuete(b.id, b.issue),
    onSuccess: relire,
  })
  const souvenir = useMutation({
    mutationFn: (s: { id: string; fichier: File }) => souvenirDeQuete(s.id, s.fichier),
    onSuccess: relire,
  })
  const partant = useMutation({ mutationFn: basculerPartant, onSuccess: relire })
  return { poser, retirer, bilan, souvenir, partant }
}
