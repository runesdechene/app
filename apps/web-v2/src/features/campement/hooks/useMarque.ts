/**
 * QUOI     — les annonces de la marque publiées dans l'appli, la plus récente d'abord.
 * POURQUOI — le cache de TanStack Query : la tente et la bande des nouvelles lisent la même liste.
 */
import { useQuery } from '@tanstack/react-query'
import { fetchAnnoncesDeLaMarque } from '../api/marque'
import { campementKey } from './useCampement'

export function useMarque() {
  return (
    useQuery({ queryKey: [...campementKey, 'marque'], queryFn: fetchAnnoncesDeLaMarque }).data ?? []
  )
}
