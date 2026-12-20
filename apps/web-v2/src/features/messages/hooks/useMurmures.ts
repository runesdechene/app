/**
 * QUOI     — les Murmures en cache : la liste des correspondants, une conversation (et son
 *            en-tête), murmurer ; le tout relu à chaque murmure écrit ou lu (temps réel).
 * POURQUOI — ouvrir une conversation marque lus les murmures reçus : le sceau disparaît de la
 *            liste. Toutes les clés sont sous ['murmures'] : une seule invalidation relit tout.
 *            Son propre murmure se modifie (15 minutes) ou se retire (migration 502).
 */
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect } from 'react'
import {
  ecouterMurmures,
  fetchConversation,
  fetchCorrespondant,
  fetchFils,
  lireMurmures,
  modifierMurmure,
  murmurer,
  retirerMurmure,
} from '../api/murmures'

const murmuresKey = ['murmures'] as const

// Écouter en direct, tant que l'écran qui l'appelle est monté.
function useEcoute() {
  const queryClient = useQueryClient()
  useEffect(
    () =>
      ecouterMurmures(() => {
        void queryClient.invalidateQueries({ queryKey: murmuresKey })
      }),
    [queryClient],
  )
}

export function useFils() {
  useEcoute()
  const query = useQuery({ queryKey: [...murmuresKey, 'fils'], queryFn: fetchFils })
  return { fils: query.data, erreur: query.isError }
}

// Le nombre de murmures reçus et pas encore lus, pour la pastille de l'onglet Messages.
export function useNonLus() {
  const { fils } = useFils()
  return (fils ?? []).reduce((total, f) => total + f.nonLus, 0)
}

// L'en-tête d'une conversation : la route le lit pour le cadre de détail. `null` : personne.
export function useCorrespondant(avec: string | null) {
  return useQuery({
    queryKey: [...murmuresKey, 'correspondant', avec],
    queryFn: () => fetchCorrespondant(avec ?? ''),
    enabled: avec !== null,
  }).data
}

export function useConversation(avec: string) {
  useEcoute()
  const queryClient = useQueryClient()
  const conversation = useQuery({
    queryKey: [...murmuresKey, 'avec', avec],
    queryFn: () => fetchConversation(avec),
  })
  const correspondant = useQuery({
    queryKey: [...murmuresKey, 'correspondant', avec],
    queryFn: () => fetchCorrespondant(avec),
  })

  // Des murmures reçus et pas encore lus : on les marque lus, la liste se relit.
  const aLire = conversation.data?.some((m) => !m.deMoi && m.luLe === null) ?? false
  useEffect(() => {
    if (!aLire) return
    void lireMurmures(avec).then(() => queryClient.invalidateQueries({ queryKey: murmuresKey }))
  }, [aLire, avec, queryClient])

  const envoi = useMutation({
    mutationFn: (texte: string) => murmurer(avec, texte),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: murmuresKey })
    },
  })

  const relire = () => queryClient.invalidateQueries({ queryKey: murmuresKey })

  return {
    murmures: conversation.data,
    modifier: (id: number, texte: string) => modifierMurmure(id, texte).then(relire),
    retirer: (id: number) => retirerMurmure(id).then(relire),
    correspondant: correspondant.data,
    introuvable: correspondant.data === null,
    envoyer: (texte: string) => envoi.mutateAsync(texte),
    echecEnvoi: envoi.isError,
  }
}
