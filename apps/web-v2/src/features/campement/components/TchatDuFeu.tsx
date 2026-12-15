/**
 * QUOI     — le tchat du feu ouvert dans le camp (maquette du 15/12, « façon Discord ») : rien ne passe
 *            par-dessus, le camp se resserre en une bande de portraits à gauche et le tchat prend le
 *            reste. Le rond du tchat, en haut de la bande, le referme ; un portrait touché est
 *            mentionné dans le message. Glisser vers la droite le referme aussi ; il repart comme il est
 *            venu, puis l'adresse change.
 * POURQUOI — c'est une adresse (`?tchat`) : le retour du navigateur ramène au camp. Le tchat
 *            lui-même vient de la zone Messages (`tchat`, posé par la coquille) : on parle sur le canal
 *            du Campement, le même qu'au Registre.
 */
import { useState, type ReactNode } from 'react'
import { useSearchParams } from 'react-router'
import messages from '@/assets/ui/onglet-messages.svg'
import { Avatar } from '@/shared/ui/Avatar'
import { useBalayer } from '../hooks/useBalayer'
import { useCamp } from '../hooks/useCamp'
import styles from './TchatDuFeu.module.css'

export type AMentionner = { id: string; nom: string }

export function TchatDuFeu({ tchat }: { tchat: (mention: AMentionner | null) => ReactNode }) {
  const { camp } = useCamp()
  const [, setAdresse] = useSearchParams()
  // Un nouvel objet à chaque toucher : toucher deux fois le même portrait le mentionne deux fois.
  const [mention, setMention] = useState<AMentionner | null>(null)
  // Fermer : le tchat glisse d'abord vers la droite, l'adresse change à la fin du mouvement.
  const [ferme, setFerme] = useState(false)
  const fermer = () => {
    setFerme(true)
  }
  const balayer = useBalayer('droite', fermer)
  const ouvert = camp && !camp.bientot ? camp : null
  const enLigne = ouvert?.coin.filter((p) => p.enLigne).length ?? 0

  return (
    <div
      className={styles.tchat}
      data-ferme={ferme || undefined}
      {...balayer}
      onAnimationEnd={(e) => {
        // le retour arrière ne rouvre pas le tchat fermé
        if (ferme && e.target === e.currentTarget) setAdresse({}, { replace: true })
      }}
    >
      <nav className={styles.bande} aria-label="Au coin du feu">
        <button
          type="button"
          className={styles.rond}
          aria-label="Fermer le tchat du feu"
          style={{ '--icone': `url("${messages}")` }}
          onClick={fermer}
        />
        <span className={styles.filet} />
        <ul className={styles.portraits}>
          {ouvert?.coin.map((p) => (
            <li key={p.id}>
              <button
                type="button"
                className={styles.portrait}
                data-loin={!p.enLigne || undefined}
                aria-label={`Mentionner ${p.nom}`}
                onClick={() => {
                  setMention({ id: p.id, nom: p.nom })
                }}
              >
                <Avatar url={p.avatar} nom={p.nom} taille="petit" />
                {p.enLigne && <span className={styles.enLigne} aria-label="en ligne" />}
              </button>
            </li>
          ))}
        </ul>
      </nav>

      <section className={styles.fenetre} aria-label="Le tchat du feu">
        <header className={styles.haut}>
          <h2 className={styles.titre}>Le tchat du feu</h2>
          {ouvert && (
            <p className={styles.compte}>
              {ouvert.auCoin} au coin du feu · {enLigne} en ligne
            </p>
          )}
        </header>
        {tchat(mention)}
      </section>
    </div>
  )
}
