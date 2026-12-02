/**
 * QUOI     — un parcours automatique, lu de haut en bas : son nom et son interrupteur, le déclencheur, chaque e-mail
 *            avec son délai, la fin, puis qui entre et qui sort.
 * POURQUOI — allumer un parcours le fait partir tout seul vers de vraies personnes : l'interrupteur s'ouvre sur une
 *            confirmation, et refuse quand le parcours n'a aucun e-mail. L'éteindre est immédiat.
 */
import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import type { Message } from '../api/messages'
import type { CleSuite } from '../api/suites'
import type { useMessagesAutomatiques } from '../hooks/useMessagesAutomatiques'
import type { Description, Vue } from '../lib/parcours'
import { MessageDeReponse } from './MessageDeReponse'
import { Pastille } from '@/shared/ui/Pastille'
import styles from './MessagesAutomatiques.module.css'

type Gestes = ReturnType<typeof useMessagesAutomatiques>

const nombre = new Intl.NumberFormat('fr-FR')

/** Le jour d'un e-mail, à changer : Entrée valide, Échap ou la sortie du champ renoncent. */
function ChampJour({ depart, onValider, onRenoncer }: { depart: number; onValider: (jour: number) => void; onRenoncer: () => void }) {
  const [valeur, setValeur] = useState(String(depart))
  const valider = () => {
    const jour = Number(valeur)
    if (Number.isInteger(jour) && jour >= 0) onValider(jour)
    else onRenoncer()
  }
  return (
    <input
      className={styles.champJour}
      type="number"
      min={0}
      step={1}
      aria-label="Jour"
      autoFocus
      value={valeur}
      onChange={(e) => { setValeur(e.target.value) }}
      onKeyDown={(e) => {
        if (e.key === 'Enter') valider()
        if (e.key === 'Escape') onRenoncer()
      }}
      onBlur={onRenoncer}
    />
  )
}

export function UnParcours({ vue, description, message, gestes }: { vue: Vue; description: Description; message: Message | undefined; gestes: Gestes }) {
  const navigate = useNavigate()
  const [aConfirmer, setAConfirmer] = useState(false)
  const [enReglage, setEnReglage] = useState<number | null>(null)
  const [ajout, setAjout] = useState<string | null>(null)
  const { activer, ajouter, regler, enregistrer } = gestes
  const estUneReponse = vue.cle === 'reponse'
  const cleDeSuite = vue.cle === 'reponse' ? null : (vue.cle satisfies CleSuite)
  const sansEmail = vue.etapes.length === 0
  const enCours = activer.isPending || enregistrer.isPending
  const dernier = vue.etapes.at(-1)?.jour ?? null

  // Les gestes sont partagés entre les parcours : chacun ne montre que l'erreur des siens.
  const erreur =
    (activer.variables?.cle === vue.cle ? activer.error : null) ??
    (ajouter.variables?.cle === vue.cle ? ajouter.error : null) ??
    (regler.variables && vue.etapes.some((e) => e.id === regler.variables.id) ? regler.error : null) ??
    (estUneReponse ? enregistrer.error : null)

  function basculer(actif: boolean) {
    setAConfirmer(false)
    if (estUneReponse) {
      if (message) enregistrer.mutate({ ...message, actif })
    } else if (cleDeSuite) {
      activer.mutate({ cle: cleDeSuite, actif })
    }
  }

  return (
    <section className={styles.vue} aria-label={vue.nom}>
      <div className={styles.entete}>
        <h2 className={styles.nom}>{vue.nom}</h2>
        <span className={styles.interrupteur}>
          <Pastille ton={vue.actif ? 'ok' : 'neutre'} point>{vue.actif ? 'Allumée' : 'Éteinte'}</Pastille>
          <button
            type="button"
            role="switch"
            className={styles.bascule}
            aria-checked={vue.actif}
            aria-label={vue.nom}
            disabled={enCours}
            onClick={() => { if (vue.actif) basculer(false); else setAConfirmer(true) }}
          />
        </span>
      </div>
      {vue.chiffres && <p className={styles.chiffres}>{vue.chiffres}</p>}

      {aConfirmer && (
        <div className={styles.confirmer} role="group" aria-label="Confirmer l’allumage">
          <p>
            {sansEmail
              ? 'Ce parcours n’a aucun e-mail : l’allumer n’enverrait rien. Écris d’abord son premier e-mail.'
              : 'Dès maintenant, ce parcours part tout seul à chaque personne qui entre, sans que tu le voies partir.'}
          </p>
          <div className={styles.boutons}>
            {!sansEmail && <button type="button" className={styles.principal} onClick={() => { basculer(true) }}>Confirmer : allumer</button>}
            <button type="button" className={styles.secondaire} onClick={() => { setAConfirmer(false) }}>{sansEmail ? 'Compris' : 'Annuler'}</button>
          </div>
        </div>
      )}
      {erreur && <p role="alert" className={styles.chiffres}>{erreur.message}</p>}

      <ol className={styles.frise}>
        <li className={[styles.etape, styles.debut].join(' ')}>
          <span className={styles.quand}>Déclencheur</span>
          <span className={styles.quoi}>{description.debut}</span>
          <span className={styles.detail}>{description.detail}</span>
        </li>

        {vue.etapes.map((e) => (
          <li key={e.id ?? 'message'} className={styles.etape}>
            <span className={styles.quand}>{e.quand}</span>
            {estUneReponse && message ? (
              <MessageDeReponse message={message} enCours={enCours} onEnregistrer={(m) => { enregistrer.mutate(m) }} />
            ) : (
              <>
                <span className={styles.quoi}>{e.objet || 'Sans objet'}</span>
                <span className={styles.detail}>{e.envoyes === 0 ? 'Pas encore parti' : `${nombre.format(e.envoyes ?? 0)} envoyés`}</span>
                <span className={styles.liensDeLEtape}>
                  {e.missiveId !== null && <Link className={styles.lien} to={`/echo/ecrire/${String(e.missiveId)}`}>Écrire cet e-mail</Link>}
                  {e.id !== null && e.jour !== null && (enReglage === e.id ? (
                    <ChampJour
                      depart={e.jour}
                      onValider={(jour) => {
                        setEnReglage(null)
                        if (e.id !== null && jour !== e.jour) regler.mutate({ id: e.id, jour })
                      }}
                      onRenoncer={() => { setEnReglage(null) }}
                    />
                  ) : (
                    <button type="button" className={styles.lien} onClick={() => { setEnReglage(e.id) }}>Changer le jour ({e.jour})</button>
                  ))}
                </span>
              </>
            )}
          </li>
        ))}

        {cleDeSuite && (
          <li className={styles.etape}>
            <span className={styles.quand}>{sansEmail ? 'Quand tu veux' : 'Ensuite'}</span>
            {sansEmail && <span className={[styles.quoi, styles.detail].join(' ')}>Aucun e-mail pour l’instant</span>}
            {ajout === null ? (
              <span className={styles.liensDeLEtape}>
                <button type="button" className={styles.lien} onClick={() => { setAjout(String(dernier === null ? 0 : dernier + 3)) }}>
                  {sansEmail ? 'Écrire le premier e-mail' : '+ Ajouter un e-mail'}
                </button>
              </span>
            ) : (
              <form
                className={styles.ajout}
                onSubmit={(ev) => {
                  ev.preventDefault()
                  ajouter.mutate({ cle: cleDeSuite, jour: Number(ajout) }, { onSuccess: (id) => { void navigate(`/echo/ecrire/${String(id)}`) } })
                }}
              >
                <label className={styles.etiquette}>
                  Jour
                  <input className={styles.champJour} type="number" min={0} step={1} required value={ajout} onChange={(ev) => { setAjout(ev.target.value) }} />
                </label>
                <button type="submit" className={styles.principal} disabled={ajouter.isPending}>Ajouter</button>
                <button type="button" className={styles.secondaire} onClick={() => { setAjout(null) }}>Annuler</button>
              </form>
            )}
          </li>
        )}

        <li className={[styles.etape, styles.fin].join(' ')}>
          <span className={styles.quand}>Fin</span>
        </li>
      </ol>

      <dl className={styles.regles}>
        <div className={styles.regle}><dt>Entrent</dt><dd>{description.qui}</dd></div>
        <div className={styles.regle}><dt>Sortent</dt><dd>{description.sort}</dd></div>
      </dl>
    </section>
  )
}
