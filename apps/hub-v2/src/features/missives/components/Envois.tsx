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
import { BoutonIcone } from '@/shared/ui/BoutonIcone'
import { EnTeteDePage } from '@/shared/ui/EnTeteDePage'
import { Pastille } from '@/shared/ui/Pastille'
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
  if (e.statut === 'programmee') return <Pastille ton="attention" point>{`Programmée pour ${moment(e.date)}`}</Pastille>
  if (e.statut === 'envoyee') return <Pastille ton="ok" point>{`Partie ${moment(e.date)}`}</Pastille>
  return <Pastille>{`Brouillon du ${jour.format(new Date(e.date))}`}</Pastille>
}

// « 40 · 50 % » : un compte (ouverts, clics, rebonds), et sa part des envoyés.
function part(n: number, sur: number): string {
  return sur === 0 ? '—' : `${nombre.format(n)} · ${String(Math.round((n / sur) * 100))} %`
}

// Une lettre partie avant le suivi n'a ni ouverture ni clic enregistrés : un tiret, pas un « 0 % » qui laisserait croire que personne ne l'a lue.
function suivi(e: Envoi, n: number): string {
  return e.ouverts === 0 && e.clics === 0 ? '—' : part(n, e.envoyes)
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
      await navigate(`/echo/ecrire/${String(id)}`)
    },
  })

  const supprimer = useMutation({
    mutationFn: supprimerMissive,
    onSuccess: () => client.invalidateQueries({ queryKey: ['missives-envois'] }),
  })

  return (
    <div className={styles.ecran}>
      <EnTeteDePage
        surtitre="Écho"
        titre="Les lettres"
        phrase="Ce qui est parti, ce qui attend son heure, et les brouillons."
        aDroite={<Bouton onClick={() => { void navigate('/echo/nouvelle') }}>Nouvelle lettre</Bouton>}
      />
      {error && <p role="alert" className={styles.erreur}>Les envois n’ont pas pu se charger : {error.message}</p>}
      {dupliquer.error && <p role="alert" className={styles.erreur}>La Missive n’a pas pu être dupliquée : {dupliquer.error.message}</p>}
      {supprimer.error && <p role="alert" className={styles.erreur}>La Missive n’a pas pu être supprimée : {supprimer.error.message}</p>}
      {data?.length === 0 && <p className={styles.calme}>Aucune lettre encore. <Link to="/echo/nouvelle">Écrire la première</Link></p>}
      {data && data.length > 0 && (
        <>
          <p className={styles.resume}>
            <strong>{data.length}</strong> {data.length > 1 ? 'lettres' : 'lettre'}
            <span className={styles.sep} aria-hidden="true" />
            <strong>{nombre.format(data.reduce((somme, e) => somme + e.envoyes, 0))}</strong> envois
            <span className={styles.sep} aria-hidden="true" />
            <strong>{data.filter((e) => e.statut === 'brouillon').length}</strong> brouillon{data.filter((e) => e.statut === 'brouillon').length > 1 ? 's' : ''}
          </p>
          <Bloc className={styles.defile ?? ''}>
            <table className={styles.tableau}>
              <thead>
                <tr>
                  <th scope="col">Objet</th>
                  <th scope="col">État</th>
                  <th scope="col">Envoyés</th>
                  <th scope="col">Ouverts</th>
                  <th scope="col">Clics</th>
                  <th scope="col">Rebonds</th>
                  <th scope="col">Échecs</th>
                  <th scope="col"><span className={styles.cache}>Gestes</span></th>
                </tr>
              </thead>
              <tbody>
                {data.map((e) => (
                  <tr key={e.id}>
                    <th scope="row">
                      <span className={styles.objet}>
                        {e.statut === 'brouillon' || e.statut === 'programmee' ? (
                          <Link to={`/echo/ecrire/${String(e.id)}`}>{e.objet || 'Sans objet'}</Link>
                        ) : (
                          <strong>{e.objet}</strong>
                        )}
                        <span className={styles.detail}>{e.liste ? LISTES[e.liste].nom : 'Pas encore de liste'}</span>
                      </span>
                    </th>
                    <td><Etat e={e} luA={dataUpdatedAt} /></td>
                    <td className={styles.nombre}>{nombre.format(e.envoyes)}</td>
                    <td className={styles.nombre}>{suivi(e, e.ouverts)}</td>
                    <td className={styles.nombre}>{suivi(e, e.clics)}</td>
                    <td className={styles.nombre}>{part(e.rebonds, e.envoyes)}</td>
                    <td className={styles.nombre}>{nombre.format(e.echecs)}</td>
                    <td>
                      <div className={styles.actions}>
                        {e.statut !== 'brouillon' && e.statut !== 'programmee' && (
                          <BoutonIcone icone="dupliquer" libelle="Dupliquer" infobulle="Dupliquer cette lettre" disabled={dupliquer.isPending} onClick={() => { dupliquer.mutate(e.id) }} />
                        )}
                        {e.statut !== 'en_cours' && (
                          <BoutonIcone
                            icone="poubelle"
                            libelle="Supprimer"
                            infobulle="Supprimer cette lettre"
                            disabled={supprimer.isPending}
                            onClick={() => {
                              if (e.statut !== 'en_cours' && confirmerSuppression(e.objet, e.statut)) supprimer.mutate(e.id)
                            }}
                          />
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Bloc>
        </>
      )}
    </div>
  )
}
