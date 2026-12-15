/**
 * QUOI     — « Tous les récits » : ceux qui ont quitté le fil (plus de 7 jours), par pages de 30.
 * POURQUOI — la page suivante part du dernier récit lu (`p_avant`) : pas de décalage si un récit
 *            entre dans l'archive entre deux pages.
 */
import { useInfiniteQuery } from '@tanstack/react-query'
import { fetchCampement } from '../api/campement'
import type { Recit } from '../api/lireCampement'

const PAGE = 30

async function page(avant: string | undefined): Promise<Recit[]> {
  const c = await fetchCampement(true, avant)
  return c.porteur ? c.recits : []
}

export function useTousLesRecits() {
  const q = useInfiniteQuery({
    queryKey: ['campement', 'archive'],
    queryFn: ({ pageParam }) => page(pageParam),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (derniere) => (derniere.length < PAGE ? undefined : derniere.at(-1)?.quand),
  })
  return {
    recits: q.data?.pages.flat(),
    erreur: q.isError,
    encore: q.hasNextPage,
    suite: () => void q.fetchNextPage(),
  }
}
