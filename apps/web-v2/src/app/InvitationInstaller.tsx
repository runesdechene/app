/**
 * QUOI     — l'invitation « Installer Runes de Chêne » : une carte posée au bas de la carte, avec
 *            l'icône de l'appli. Le bouton du navigateur (Android, PC), ou le geste à faire à la
 *            main sur iPhone ; la croix la fait taire.
 * POURQUOI — la V1 la montrait, la V2 l'avait perdue (Uriel, 31/10). Sur iPhone, les
 *            notifications n'existent que dans l'appli installée. Maquette d'Uriel : Figma 865:2549.
 * ATTENTION — comme la V1, elle revient à chaque ouverture tant que l'appli n'est pas installée ;
 *            la croix la fait taire jusqu'à la prochaine, et « Installer l'appli » du menu du
 *            profil la fait revenir (installation.ts). Elle attend que l'invitation de position
 *            soit passée : jamais deux invitations à la fois. L'icône est celle du manifeste.
 *            Sur la vitrine, pas d'invitation de position : elle n'attend rien (Uriel, 24/12). Dans
 *            le navigateur d'Instagram, rien ne s'installe : elle dit d'ouvrir le vrai.
 */
import { useSyncExternalStore } from 'react'
import partager from '@/assets/ui/partager-encre.svg'
import { invitationPositionVue } from '@/features/carte/lib/invitationPosition'
import { useAutorisationPosition } from '@/shared/hooks/useAutorisationPosition'
import { Button } from '@/shared/ui/Button'
import {
  dansInstagram,
  estInstallee,
  installation,
  installer,
  lienVersLeNavigateur,
  repousserInvitation,
  surIPhone,
} from './installation'
import styles from './InvitationInstaller.module.css'

const TITRE = 'Installer Runes de Chêne'

export function InvitationInstaller({ apresLaPosition = true }: { apresLaPosition?: boolean }) {
  const possible = useSyncExternalStore(installation.suivre, installation.possible)
  const repoussee = useSyncExternalStore(installation.suivre, installation.repoussee)
  const { autorisation } = useAutorisationPosition()
  const iPhone = surIPhone()
  const instagram = dansInstagram()
  const positionEnAttente =
    apresLaPosition && autorisation === 'a-demander' && !invitationPositionVue()
  if (repoussee || positionEnAttente || estInstallee() || !(possible || iPhone || instagram))
    return null

  return (
    // Pas un <aside> : la coquille réserve `> aside` à son panneau de détail.
    <div className={styles.invitation} role="region" aria-label={TITRE}>
      <img className={styles.icone} src="/icon-512.png" alt="" />
      <div className={styles.texte}>
        <p className={styles.titre}>{TITRE}</p>
        {instagram ? (
          <DepuisInstagram />
        ) : iPhone ? (
          <p className={styles.explication}>
            Touche <img className={styles.partager} src={partager} alt="Partager" />, puis « Sur
            l’écran d’accueil » : la carte en plein écran, et les notifications.
          </p>
        ) : (
          <>
            <p className={styles.explication}>
              Retrouve la carte sur ton écran d’accueil, en plein écran, comme une vraie appli.
            </p>
            {/* La demande ne sert qu'une fois : l'invitation disparaît avec elle. */}
            <Button
              onClick={() => {
                void installer()
              }}
            >
              Installer
            </Button>
          </>
        )}
      </div>
      <button
        type="button"
        className={styles.croix}
        aria-label="Plus tard"
        onClick={() => {
          repousserInvitation(true)
        }}
      />
    </div>
  )
}

// Le navigateur d'Instagram n'installe rien : un bouton rouvre la page dans Safari ou Chrome.
function DepuisInstagram() {
  const lien = lienVersLeNavigateur()
  if (!lien) {
    return (
      <p className={styles.explication}>
        Ouvre cette page dans ton navigateur (les trois points, en haut à droite) : c’est là qu’elle
        s’installe.
      </p>
    )
  }
  return (
    <>
      <p className={styles.explication}>
        Instagram ne sait pas installer d’appli : ouvre la page dans {lien.nom}.
      </p>
      <Button href={lien.href}>Ouvrir dans {lien.nom}</Button>
    </>
  )
}
