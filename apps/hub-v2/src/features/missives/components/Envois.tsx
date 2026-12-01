/**
 * QUOI     — « Envois » : une ligne par Missive, la plus récente en tête — son objet, sa liste, son état, et
 *            ce qu'il en est advenu (envoyés, échecs, ouverts, clics). Au style du tableau de Comptes.
 *            Un envoi qui attend son départ ou qui est en cours se voit, et la page se relit seule.
 * POURQUOI — un brouillon ou une Missive programmée se rouvre dans « Écrire » ; une Missive partie ne
 *            change plus, elle se duplique en un nouveau brouillon.
 */
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Link, useNavigate } from 'react-router'
import { Bloc } from '@/shared/ui/Bloc'
import { Bouton } from '@/shared/ui/Bouton'
import { EnTeteDePage } from '@/shared/ui/EnTeteDePage'
import { lireEnvois, type Envoi } from '../api/envois'
import { dupliquerMissive, supprimerMissive } from '../api/missives'
import { LISTES } from '../lib/listes'
import { confirmerSuppression } from '../lib/suppression'
import styles from './Missives.module.css'

const nombre = new Intl.NumberFormat('fr-FR')
const jour = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long', timeZone: 'Europe/Paris' })
const heures = new Intl.DateTimeFormat('fr-FR', { hour: 'numeric', minute: 'numeric', timeZone: 'Europe/Paris' })

/** « le 7 décembre, 18 h », ou « 18 h 30 » quand les minutes comptent. */
function moment(iso: string): string {
  const date = new Date(iso)
  const [h = '', m = '00'] = heures.format(date).split(':')
  return `le ${jour.format(date)}, ${h} h${m === '00' ? '' : ` ${m}`}`
}

/** L'envoi passe toutes les cinq minutes : à l'heure dite, une Missive attend encore son passage. */
function Etat({ e, luA }: { e: Envoi; luA: number }) {
  if (e.statut === 'en_cours') {
    const faits = e.envoyes + e.echecs
    return (
      <span className={styles.enMouvement}>
        <span className={styles.pouls} aria-hidden="true" />
        {`En cours · ${nombre.format(faits)} / ${nombre.format(e.total)}`}
        <progress className={styles.progres} value={faits} max={e.total} aria-label="Avancement de l’envoi" />
      </span>
    )
  }
  if (e.statut === 'programmee' && new Date(e.date).getTime() <= luA) {
    return (
      <span className={styles.enMouvement}>
        <span className={styles.pouls} aria-hidden="true" />
        Départ dans moins de 5 min
      </span>
    )
  }
  return texteDeLEtat(e)
}

function texteDeLEtat(e: Envoi): string {
  if (e.statut === 'programmee') return `Programmée pour ${moment(e.date)}`
  if (e.statut === 'envoyee') return `Partie ${moment(e.date)}`
  return `Brouillon du ${jour.format(new Date(e.date))}`
}

// « 40 · 50 % » : les ouvertures, et leur part des envoyés.
function part(n: number, sur: number): string {
  return sur === 0 ? '—' : `${nombre.format(n)} · ${String(Math.round((n / sur) * 100))} %`
}

export function Envois() {
  // « Maintenant » est l’heure de la dernière lecture : la page se relit seule tant qu’un envoi attend.
  const { data, error, dataUpdatedAt } = useQuery({
    queryKey: ['missives-envois'],
    queryFn: lireEnvois,
    // Tant qu'une Missive attend ou part, la page se relit seule.
    refetchInterval: (q) => (q.state.data?.some((e) => e.statut === 'programmee' || e.statut === 'en_cours') ? 15_000 : false),
  })

  const client = useQueryClient()
  const navigate = useNavigate()
  const dupliquer = useMutation({
    mutationFn: dupliquerMissive,
    onSuccess: async (id) => {
      await client.invalidateQueries({ queryKey: ['missives-envois'] })
      await navigate(`/missives/ecrire/${String(id)}`)
    },
  })

  const supprimer = useMutation({
    mutationFn: supprimerMissive,
    onSuccess: () => client.invalidateQueries({ queryKey: ['missives-envois'] }),
  })

  return (
    <div className={styles.ecran}>
      <EnTeteDePage surtitre="Missives" titre="Les envois" phrase="Ce qui est parti, ce qui attend son heure, et les brouillons." />
      {error && <p role="alert" className={styles.erreur}>Les envois n’ont pas pu se charger : {error.message}</p>}
      {dupliquer.error && <p role="alert" className={styles.erreur}>La Missive n’a pas pu être dupliquée : {dupliquer.error.message}</p>}
      {supprimer.error && <p role="alert" className={styles.erreur}>La Missive n’a pas pu être supprimée : {supprimer.error.message}</p>}
      {data?.length === 0 && <p className={styles.calme}>Aucune Missive encore. <Link to="/missives/ecrire">Écrire la première</Link></p>}
      {data && data.length > 0 && (
        <Bloc className={styles.defile ?? ''}>
          <table className={styles.tableau}>
            <thead>
              <tr>
                <th scope="col">Objet</th>
                <th scope="col">Liste</th>
                <th scope="col">État</th>
                <th scope="col">Envoyés</th>
                <th scope="col">Rebonds</th>
                <th scope="col">Échecs</th>
                <th scope="col">Ouverts</th>
                <th scope="col">Clics</th>
              </tr>
            </thead>
            <tbody>
              {data.map((e) => (
                <tr key={e.id}>
                  <th scope="row">
                    {e.statut === 'brouillon' || e.statut === 'programmee' ? (
                      <Link to={`/missives/ecrire/${String(e.id)}`}>{e.objet || 'Sans objet'}</Link>
                    ) : (
                      <>
                        {e.objet}{' '}
                        <Bouton sorte="discret" disabled={dupliquer.isPending} onClick={() => { dupliquer.mutate(e.id) }}>
                          Dupliquer
                        </Bouton>
                      </>
                    )}
                    {e.statut !== 'en_cours' && (
                      <Bouton
                        sorte="discret"
                        disabled={supprimer.isPending}
                        onClick={() => {
                          if (e.statut !== 'en_cours' && confirmerSuppression(e.objet, e.statut)) supprimer.mutate(e.id)
                        }}
                      >
                        Supprimer
                      </Bouton>
                    )}
                  </th>
                  <td>{e.liste ? LISTES[e.liste].nom : '—'}</td>
                  <td><Etat e={e} luA={dataUpdatedAt} /></td>
                  <td>{nombre.format(e.envoyes)}</td>
                  <td>{part(e.rebonds, e.envoyes)}</td>
                  <td>{nombre.format(e.echecs)}</td>
                  <td>{part(e.ouverts, e.envoyes)}</td>
                  <td>{part(e.clics, e.envoyes)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Bloc>
      )}
    </div>
  )
}
