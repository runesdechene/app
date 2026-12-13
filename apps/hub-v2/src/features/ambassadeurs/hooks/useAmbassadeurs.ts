/**
 * QUOI     — les ambassadeurs et les gestes qui les changent ; les listes d'Écho se relisent après.
 */
import { CLE_DES_LISTES } from '@runesdechene/echo'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { lireAmbassadeurs, nommerAmbassadeur, retirerAmbassadeur, type Role } from '../api/ambassadeurs'

export function useAmbassadeurs() {
  const client = useQueryClient()
  // Un ambassadeur de plus ou de moins change aussi le compte de sa liste.
  const relire = () =>
    Promise.all([
      client.invalidateQueries({ queryKey: CLE_DES_LISTES }),
      client.invalidateQueries({ queryKey: ['missives-ambassadeurs'] }),
    ])
  return {
    ambassadeurs: useQuery({ queryKey: ['missives-ambassadeurs'], queryFn: lireAmbassadeurs }),
    nommer: useMutation({
      mutationFn: ({ id, role }: { id: string; role: Role }) => nommerAmbassadeur(id, role),
      onSuccess: relire,
    }),
    retirer: useMutation({ mutationFn: retirerAmbassadeur, onSuccess: relire }),
  }
}
