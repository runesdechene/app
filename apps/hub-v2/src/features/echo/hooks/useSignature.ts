/**
 * QUOI     — la signature et le geste de l'enregistrer ; le composer de réponse la lit aussi (sans elle, il signe « Uriel »).
 */
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { enregistrerSignature, lireSignature, type Signature } from '../api/signature'

const CLE = ['echo-signature']

export function useSignature() {
  return useQuery({ queryKey: CLE, queryFn: lireSignature, retry: false })
}

export function useEnregistrerSignature() {
  const client = useQueryClient()
  return useMutation({ mutationFn: (s: Signature) => enregistrerSignature(s), onSuccess: () => client.invalidateQueries({ queryKey: CLE }) })
}
