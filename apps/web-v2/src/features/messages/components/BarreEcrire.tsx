/**
 * QUOI     — la barre pour écrire de la messagerie (maquettes 45:278 et 264:162) : un cadre
 *            arrondi, le champ, le bouton rond ; `avant` pose ce qu'il faut sur son bord (le
 *            choix du canal), `dessus` ce qui s'ouvre au-dessus (les Explorateurs à mentionner).
 * POURQUOI — Uriel, 28/09 : le même champ partout dans la messagerie, pas un composant de plus
 *            par écran. Le champ se vide quand le message est parti, jamais avant. Pendant l'envoi
 *            (une photo prend quelques secondes), le bouton tourne et ne renvoie pas (Uriel, 17/12).
 * ATTENTION — une zone de texte d'une ligne, pas un `input` : sur Android, Chrome pose sa barre de mots
 *            de passe, cartes et adresses au-dessus du clavier pour tout `input`, même avec
 *            `autocomplete="off"` (Uriel, 17/12). Entrée envoie, comme avant.
 *            `saisie` rend le texte à qui le tient (le Registre, pour les mentions) : il suit
 *            alors aussi le curseur. Sans elle, la barre tient son texte seule (les Murmures).
 */
import { useState, type KeyboardEvent, type ReactNode, type RefObject } from 'react'
import styles from './BarreEcrire.module.css'

type Saisie = {
  texte: string
  changer: (texte: string, curseur: number) => void
  // Les touches, avant la barre : la liste des mentions s'en sert (flèches, Entrée, Échap).
  clavier?: (e: KeyboardEvent<HTMLTextAreaElement>) => void
  champ: RefObject<HTMLTextAreaElement | null>
}

export function BarreEcrire({
  invite,
  maximum,
  onEnvoyer,
  avant,
  dessus,
  haut,
  saisie,
  pret = false,
}: {
  invite: string
  maximum: number
  onEnvoyer: (texte: string) => Promise<void>
  avant?: ReactNode
  dessus?: ReactNode
  haut?: ReactNode // une ligne dans le cadre, au-dessus du champ (à qui l'on écrit, Registre)
  saisie?: Saisie
  pret?: boolean // de quoi partir sans texte : une photo jointe (Registre)
}) {
  const [texteSeul, setTexteSeul] = useState('')
  const [envoi, setEnvoi] = useState(false)
  const texte = saisie ? saisie.texte : texteSeul
  const changer = (t: string, curseur: number) => {
    if (saisie) saisie.changer(t, curseur)
    else setTexteSeul(t)
  }

  return (
    <form
      className={styles.barre}
      onSubmit={(e) => {
        e.preventDefault()
        const t = texte.trim()
        if (envoi || (!t && !pret)) return
        setEnvoi(true)
        void onEnvoyer(t)
          .then(() => {
            changer('', 0)
          })
          .finally(() => {
            setEnvoi(false)
          })
      }}
    >
      {dessus}
      {haut && <div className={styles.haut}>{haut}</div>}
      {avant}
      <textarea
        ref={saisie?.champ}
        className={styles.champ}
        rows={1}
        aria-label={invite}
        placeholder={`${invite}…`}
        maxLength={maximum}
        enterKeyHint="send"
        value={texte}
        onChange={(e) => {
          changer(e.target.value, e.target.selectionStart)
        }}
        onKeyDown={(e) => {
          saisie?.clavier?.(e)
          // Entrée envoie (la liste des mentions l'a peut-être déjà prise) ; Maj+Entrée va à la ligne.
          if (e.key !== 'Enter' || e.shiftKey || e.defaultPrevented) return
          e.preventDefault()
          e.currentTarget.form?.requestSubmit()
        }}
        onSelect={(e) => {
          changer(e.currentTarget.value, e.currentTarget.selectionStart)
        }}
      />
      <button
        type="submit"
        className={styles.envoyer}
        aria-label="Envoyer"
        aria-busy={envoi || undefined}
        disabled={envoi || (!texte.trim() && !pret)}
      >
        <span className={envoi ? styles.roue : styles.fleche} aria-hidden="true" />
      </button>
    </form>
  )
}
