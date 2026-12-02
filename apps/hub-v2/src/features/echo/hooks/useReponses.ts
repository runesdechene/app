/**
 * QUOI     — les réponses aux lettres, relues toutes les minutes, et le geste de les marquer lues.
 * POURQUOI — le menu d'Écho (pastille), l'Aperçu et l'écran Réponses lisent la même requête : un seul état.
 */
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { lireReponses, marquerReponse, repondre } from '../api/reponses'

const CLE = ['echo-reponses']

export function useReponses() {
  // Sans retry : tant que la base n'est pas prête, l'erreur se dit tout de suite.
  return useQuery({ queryKey: CLE, queryFn: lireReponses, refetchInterval: 60_000, retry: false })
}

export function useMarquerReponse() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: ({ id, lu }: { id: string; lu: boolean }) => marquerReponse(id, lu),
    onSuccess: () => client.invalidateQueries({ queryKey: CLE }),
  })
}

export function useRepondre() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: ({ id, texte }: { id: string; texte: string }) => repondre(id, texte),
    onSuccess: () => client.invalidateQueries({ queryKey: CLE }),
  })
}
