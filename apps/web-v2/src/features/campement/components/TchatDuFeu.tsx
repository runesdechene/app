/**
 * QUOI     — le tchat du feu ouvert dans le camp (maquette du 15/12, « façon Discord ») : rien ne passe
 *            par-dessus, le camp se resserre en une bande de portraits à gauche et le tchat prend le
 *            reste : le Registre, le même que dans les Messages, sur le canal du Campement. Toucher la bande (le rond du tchat, un portrait) ramène au camp, comme glisser vers
 *            la droite ; le tchat repart comme il est venu, puis l'adresse change.
 * POURQUOI — un seul tchat dans l'appli (Uriel, 15/12) : on le retrouve depuis le camp sans changer
 *            d'onglet. C'est une adresse (`?tchat`) : le retour du navigateur ramène au camp. Le
 *            Registre vient de la zone Messages (`tchat`, posé par la coquille).
 */
import { useState, type ReactNode } from 'react'
import { useSearchParams } from 'react-router'
import messages from '@/assets/ui/onglet-messages.svg'
import { Avatar } from '@/shared/ui/Avatar'
import { useBalayer } from '../hooks/useBalayer'
import { useCamp } from '../hooks/useCamp'
import styles from './TchatDuFeu.module.css'

export function TchatDuFeu({ tchat }: { tchat: ReactNode }) {
  const { camp } = useCamp()
  const [, setAdresse] = useSearchParams()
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
      {/* La bande est un bout du camp : la toucher n'importe où y ramène (Uriel, 15/12). */}
      <nav className={styles.bande} aria-label="Au coin du feu" onClick={fermer}>
        <button
          type="button"
          className={styles.rond}
          aria-label="Fermer le Registre"
          style={{ '--icone': `url("${messages}")` }}
        />
        <span className={styles.filet} />
        <ul className={styles.portraits}>
          {ouvert?.coin.map((p) => (
            <li key={p.id}>
              <span className={styles.portrait} data-loin={!p.enLigne || undefined}>
                <Avatar url={p.avatar} nom={p.nom} taille="petit" />
                {p.enLigne && <span className={styles.enLigne} aria-label="en ligne" />}
              </span>
            </li>
          ))}
        </ul>
      </nav>

      <section className={styles.fenetre} aria-label="Le Registre">
        <header className={styles.haut}>
          <h2 className={styles.titre}>Le Registre</h2>
          {ouvert && (
            <p className={styles.compte}>
              {ouvert.auCoin} au coin du feu · {enLigne} en ligne
            </p>
          )}
        </header>
        {tchat}
      </section>
    </div>
  )
}
