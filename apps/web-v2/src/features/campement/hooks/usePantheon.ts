/**
 * QUOI     — le Panthéon, lu quand on ouvre son onglet.
 */
import { useQuery } from '@tanstack/react-query'
import { fetchPantheon } from '../api/pantheon'
import { campementKey } from './useCampement'

export function usePantheon() {
  return useQuery({ queryKey: [...campementKey, 'pantheon'], queryFn: fetchPantheon }).data ?? null
}
