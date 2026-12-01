/**
 * QUOI     — supprimer un compte, Hub et boutique (fonction compte-supprimer, mig 600) : le bilan d'abord,
 *            la suppression ensuite.
 */
import { appelerFonction, lireReponse } from '@/shared/lib/fonctions'

export type Bilan = { bloque: string[]; connexion: boolean; shopify: number | null }

export async function lireBilanDeSuppression(id: string): Promise<Bilan> {
  return lireReponse<Bilan>(await appelerFonction('compte-supprimer', { methode: 'POST', corps: { id } }))
}

export async function supprimerCompte(id: string): Promise<void> {
  await lireReponse(await appelerFonction('compte-supprimer', { methode: 'POST', corps: { id, confirmer: true } }))
}
