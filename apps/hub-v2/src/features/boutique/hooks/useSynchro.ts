/**
 * QUOI     — la liaison comptes-clients et la pose des étiquettes de provenance, avec leur progression.
 * POURQUOI — la liaison change les comptes : la liste des comptes et l'ouverture se relisent. La pose lit tout (comptes reliés,
 *            clients Shopify), prépare les lots puis les envoie en montrant « fait / total » ; une erreur
 *            avant l'envoi arrête tout sans rien poser.
 */
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { lireClientsShopify } from '../api/shopify'
import { compterLesRefusAtransmettre, desabonnerUnLot, envoyerEtiquettes, lireComptesClients, relierComptesEtClients } from '../api/synchro'
import { envoyerParLots, preparerEtiquetage, type Progres } from '../lib/provenance'

export type FinDePose = Progres & { ignores: number }

export function useLiaison() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: relierComptesEtClients,
    onSuccess: () => Promise.all(['hub-comptes', 'hub-ouverture'].map((k) => client.invalidateQueries({ queryKey: [k] }))),
  })
}

export function useAlignement() {
  const [fait, setFait] = useState(0)
  const verification = useMutation({ mutationFn: compterLesRefusAtransmettre })
  const alignement = useMutation({
    mutationFn: async () => {
      setFait(0)
      let total = 0
      // Un lot après l'autre ; on s'arrête quand il n'en reste plus, ou quand Shopify n'en accepte plus aucun.
      for (;;) {
        const lot = await desabonnerUnLot()
        total += lot.traites
        setFait(total)
        if (lot.restant === 0 || lot.traites === 0) return { fait: total, restant: lot.restant }
      }
    },
  })
  return { verification, alignement, fait }
}

export function usePoseDesEtiquettes() {
  const [progres, setProgres] = useState<Progres | null>(null)
  const pose = useMutation({
    mutationFn: async (): Promise<FinDePose> => {
      setProgres(null)
      const [comptes, clients] = await Promise.all([lireComptesClients(), lireClientsShopify()])
      const { lots, ignores } = preparerEtiquetage(comptes, clients)
      const fin = await envoyerParLots(lots, envoyerEtiquettes, setProgres)
      return { ...fin, ignores }
    },
  })
  return { ...pose, progres }
}
