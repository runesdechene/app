/**
 * QUOI     — « Première réponse », un message automatique d'Écho : quand une personne abonnée répond pour la
 *            première fois à une lettre, elle reçoit ce message, une seule fois (le sondage, avec {questionnaire}).
 * POURQUOI — il part tout seul, à de vraies personnes : il naît ÉTEINT, et ne s'allume qu'après une confirmation
 *            écrite. L'éteindre est immédiat.
 */
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { enregistrerMessage, lireMessage, type Message } from '../api/messages'
import styles from './PremiereReponse.module.css'

const CLE = ['echo-message-premiere-reponse']

function Formulaire({ message }: { message: Message }) {
  const client = useQueryClient()
  const [objet, setObjet] = useState(message.objet)
  const [texte, setTexte] = useState(message.texte)
  const [aConfirmer, setAConfirmer] = useState(false)
  const enregistrer = useMutation({
    mutationFn: (m: Message) => enregistrerMessage(m),
    onSuccess: () => client.invalidateQueries({ queryKey: CLE }),
  })

  const complet = objet.trim() !== '' && texte.trim() !== ''
  const garder = (actif: boolean) => { enregistrer.mutate({ actif, objet, texte }) }
  const apercu = texte.replaceAll('{prénom}', 'Camille').replaceAll('{questionnaire}', 'https://hub.runesdechene.com/qui-es-tu?j=…')

  return (
    <section className={styles.bloc} aria-labelledby="premiere-reponse">
      <div className={styles.tete}>
        <h2 id="premiere-reponse" className={styles.titre}>Quand quelqu’un répond pour la première fois</h2>
        <span className={styles.etat} data-actif={message.actif}>{message.actif ? 'Allumé' : 'Éteint'}</span>
      </div>
      <p className={styles.doux}>
        Une personne abonnée qui répond à une lettre reçoit ce message, une seule fois, avec le lien du sondage. Les absences et les robots n’en reçoivent jamais.
      </p>
      <label className={styles.champ}>
        L’objet
        <input value={objet} onChange={(e) => { setObjet(e.target.value) }} />
      </label>
      <label className={styles.champ}>
        Le texte
        <textarea value={texte} onChange={(e) => { setTexte(e.target.value) }} />
      </label>
      <p className={[styles.doux, styles.petit].join(' ')}>
        <span className={styles.jeton}>{'{prénom}'}</span> devient son prénom, <span className={styles.jeton}>{'{questionnaire}'}</span> le lien du sondage « Dis-nous qui tu es ».
      </p>
      {!texte.includes('{questionnaire}') && <p role="status" className={styles.alerte}>Le lien du sondage n’est pas dans le texte.</p>}
      <p className={[styles.doux, styles.petit].join(' ')}>Aperçu</p>
      <p className={styles.apercu}>{apercu}</p>

      {aConfirmer && (
        <div className={styles.confirmer} role="group" aria-label="Confirmer l’allumage">
          <p className={styles.doux}>
            Dès que tu confirmes, chaque personne abonnée qui répond pour la première fois reçoit ce message, toute seule, sans que tu le voies partir.
          </p>
          <div className={styles.actions}>
            <button type="button" className={styles.principal} disabled={!complet || enregistrer.isPending} onClick={() => { garder(true); setAConfirmer(false) }}>
              Confirmer : allumer
            </button>
            <button type="button" className={styles.secondaire} onClick={() => { setAConfirmer(false) }}>Annuler</button>
          </div>
        </div>
      )}

      <div className={styles.actions}>
        <button type="button" className={styles.principal} disabled={!complet || enregistrer.isPending} onClick={() => { garder(message.actif) }}>
          Enregistrer
        </button>
        {message.actif ? (
          <button type="button" className={styles.secondaire} disabled={enregistrer.isPending} onClick={() => { garder(false) }}>Éteindre</button>
        ) : (
          !aConfirmer && <button type="button" className={styles.secondaire} disabled={!complet} onClick={() => { setAConfirmer(true) }}>Allumer…</button>
        )}
      </div>
      {enregistrer.isSuccess && <p role="status" className={styles.alerte}>Enregistré.</p>}
      {enregistrer.error && <p role="alert" className={styles.alerte}>Le message n’a pas pu être enregistré.</p>}
    </section>
  )
}

export function PremiereReponse() {
  const { data, error } = useQuery({ queryKey: CLE, queryFn: lireMessage, retry: false })
  if (error) return <p role="alert" className={styles.alerte}>{error.message}</p>
  if (!data) return <p className={styles.doux}>Chargement…</p>
  // `key` : le formulaire repart de ce que dit la base après chaque enregistrement.
  return <Formulaire key={`${String(data.actif)}|${data.objet}|${data.texte}`} message={data} />
}
