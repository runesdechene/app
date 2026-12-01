/**
 * QUOI     — ce que lit et change la page des messages automatiques : les suites du Hub et le message de
 *            première réponse. Chaque geste relit ce qu'il a changé.
 */
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { enregistrerMessage, lireMessage, type Message } from '../api/messages'
import { activerSuite, ajouterEtape, lireSuites, reglerEtape, type CleSuite } from '../api/suites'

const SUITES = ['echo-suites']
const MESSAGE = ['echo-message-premiere-reponse']

export function useMessagesAutomatiques() {
  const client = useQueryClient()
  const relire = (cle: string[]) => client.invalidateQueries({ queryKey: cle })
  return {
    // Sans retry : tant que la base n'est pas prête, l'erreur se dit tout de suite.
    suites: useQuery({ queryKey: SUITES, queryFn: lireSuites, retry: false }),
    message: useQuery({ queryKey: MESSAGE, queryFn: lireMessage, retry: false }),
    activer: useMutation({ mutationFn: ({ cle, actif }: { cle: CleSuite; actif: boolean }) => activerSuite(cle, actif), onSuccess: () => relire(SUITES) }),
    ajouter: useMutation({ mutationFn: ({ cle, jour }: { cle: CleSuite; jour: number }) => ajouterEtape(cle, jour), onSuccess: () => relire(SUITES) }),
    regler: useMutation({ mutationFn: ({ id, jour }: { id: number; jour: number }) => reglerEtape(id, jour), onSuccess: () => relire(SUITES) }),
    enregistrer: useMutation({ mutationFn: (m: Message) => enregistrerMessage(m), onSuccess: () => relire(MESSAGE) }),
  }
}
