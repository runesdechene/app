/**
 * QUOI     — l'e-mail du parcours « Première réponse » : son objet et son texte, avec un aperçu.
 * POURQUOI — contrairement aux e-mails des suites, ce message s'écrit ici, en texte seul : {prénom} devient le
 *            prénom, {questionnaire} le lien du sondage. L'allumer se fait dans l'en-tête du parcours : ce qui part
 *            est toujours le texte enregistré, jamais une frappe en cours.
 */
import { useState } from 'react'
import type { Message } from '../api/messages'
import styles from './MessagesAutomatiques.module.css'

export function MessageDeReponse({ message, enCours, onEnregistrer }: { message: Message; enCours: boolean; onEnregistrer: (m: Message) => void }) {
  const [objet, setObjet] = useState(message.objet)
  const [texte, setTexte] = useState(message.texte)
  const complet = objet.trim() !== '' && texte.trim() !== ''
  const apercu = texte.replaceAll('{prénom}', 'Camille').replaceAll('{questionnaire}', 'https://hub.runesdechene.com/qui-es-tu?j=…')

  return (
    <div className={styles.message}>
      <label className={styles.champ}>
        L’objet
        <input value={objet} onChange={(e) => { setObjet(e.target.value) }} />
      </label>
      <label className={styles.champ}>
        Le texte
        <textarea value={texte} onChange={(e) => { setTexte(e.target.value) }} />
      </label>
      <p className={styles.petit}>
        <span className={styles.jeton}>{'{prénom}'}</span> devient son prénom, <span className={styles.jeton}>{'{questionnaire}'}</span> le lien du sondage « Dis-nous qui tu es ».
      </p>
      {!texte.includes('{questionnaire}') && <p role="status" className={styles.petit}>Le lien du sondage n’est pas dans le texte.</p>}
      <p className={styles.petit}>Aperçu</p>
      <p className={styles.apercu}>{apercu}</p>
      <div className={styles.boutons}>
        <button type="button" className={styles.principal} disabled={!complet || enCours} onClick={() => { onEnregistrer({ actif: message.actif, objet, texte }) }}>
          Enregistrer
        </button>
      </div>
    </div>
  )
}
