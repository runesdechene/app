/**
 * QUOI     — le thème du Campement, relu toutes les dix minutes : un changement du Hub arrive sans recharger.
 */
import { useQuery } from '@tanstack/react-query'
import { lireTheme, type Theme } from '../api/theme'

export function useTheme(): Theme {
  const { data } = useQuery({
    queryKey: ['campement-theme'],
    queryFn: lireTheme,
    refetchInterval: 600_000,
  })
  return data ?? 'aucun'
}
