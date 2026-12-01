/**
 * QUOI     — « Supprimer le compte », au pied de la fiche : un premier bouton examine le compte et dit ce qui
 *            se passera ; un second, seulement si rien ne le protège, le supprime pour de bon.
 */
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router'
import { Bouton } from '@/shared/ui/Bouton'
import { TitreDeSection } from '@/shared/ui/TitreDeSection'
import { lireBilanDeSuppression, supprimerCompte } from '../api/supprimerCompte'
import styles from './Communaute.module.css'

export function SupprimerCompte({ id, nom, retour }: { id: string; nom: string; retour: string }) {
  const navigate = useNavigate()
  const client = useQueryClient()
  const examen = useMutation({ mutationFn: lireBilanDeSuppression })
  const suppression = useMutation({
    mutationFn: supprimerCompte,
    onSuccess: async () => {
      await navigate(retour)
      // La liste se relit ; la fiche supprimée n'est pas redemandée.
      client.removeQueries({ predicate: (q) => q.queryKey.includes(id) })
      await client.invalidateQueries()
    },
  })
  const bilan = examen.data
  const erreur = examen.error ?? suppression.error

  return (
    <>
      <TitreDeSection titre="Supprimer" />
      {!bilan && (
        <Bouton sorte="discret" disabled={examen.isPending} onClick={() => { examen.mutate(id) }}>
          {examen.isPending ? 'Examen du compte…' : 'Supprimer le compte'}
        </Bouton>
      )}
      {bilan && bilan.bloque.length > 0 && (
        <p>Ce compte ne se supprime pas ici : il a {bilan.bloque.join(', ')}.</p>
      )}
      {bilan && bilan.bloque.length === 0 && (
        <>
          <p>
            Supprimer {nom} pour de bon, avec son activité dans l’appli.
            {bilan.connexion && ' Sa connexion disparaît aussi : cette personne ne pourra plus entrer avec ce compte.'}
            {bilan.shopify === null ? ' Aucun client Shopify n’est relié.' : ' Son client Shopify est supprimé en premier ; si Shopify refuse, rien ne change ici.'}
          </p>
          <Bouton disabled={suppression.isPending} onClick={() => { suppression.mutate(id) }}>
            {suppression.isPending ? 'Suppression…' : 'Confirmer la suppression'}
          </Bouton>{' '}
          <Bouton sorte="discret" disabled={suppression.isPending} onClick={() => { examen.reset(); suppression.reset() }}>
            Annuler
          </Bouton>
        </>
      )}
      {erreur && <p role="alert" className={styles.calme}>{erreur.message}</p>}
    </>
  )
}
