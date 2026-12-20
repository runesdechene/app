/**
 * QUOI     — la barre : Accueil · Carte · Codex · Messages · Compte ; pendant l'essai du camp, au
 *            téléphone, Campement · Carte · « + » · Codex · Compte (maquette du 20/12) ; sur PC, le
 *            sélecteur de mode puis Codex · Messages · Compte ; icône gravée + libellé, lisière de
 *            forêt au-dessus ; l'onglet Compte montre l'avatar de l'Explorateur à la place d'une icône.
 * POURQUOI — un toucher est traduit par resolveTabPress (règles mobiles) puis appliqué ici.
 *            Sur PC, un fond clair glisse jusqu'à l'onglet actif : un seul élément, le curseur,
 *            déplacé en CSS selon son rang (`--rang`), comme la brique Segments.
 * ATTENTION — ce sont des <button>, pas des <a> : un onglet n'ouvre pas toujours son adresse
 *            (mémoire, double toucher ; sur téléphone, le portrait ouvre le menu du profil). aria-current marque l'onglet actif pour les lecteurs
 *            d'écran. Les icônes sont décoratives (aria-hidden) : le libellé porte le nom.
 *            L'onglet Messages porte la pastille des non-lus, posée sur son icône ; au camp, c'est la
 *            goutte du Registre, en haut, qui la porte.
 */
import { Fragment, useState } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { useExplorateur } from '@/features/compte/hooks/useExplorateur'
import { useMonIdentifiant } from '@/features/compte/hooks/useMonIdentifiant'
import { useNonLus } from '@/features/messages/hooks/useMurmures'
import { useRegistreNonLus } from '@/features/messages/hooks/useRegistre'
import accueilIcon from '@/assets/ui/onglet-accueil.png'
import carteIcon from '@/assets/ui/onglet-carte.svg'
import plus from '@/assets/ui/plus.svg'
import codexIcon from '@/assets/ui/onglet-codex.svg'
import messagesIcon from '@/assets/ui/onglet-messages.svg'
import { Avatar } from '@/shared/ui/Avatar'
import { Pastille } from '@/shared/ui/Pastille'
import { Text } from '@/shared/ui/Text'
import { useMoi } from '@/shared/hooks/useMoi'
import { useSurOrdinateur } from '@/shared/hooks/useSurOrdinateur'
import { ROUVERT_PAR_UN_ONGLET } from '../navigation/closeDetail'
import { resolveTabPress, tabOf, TABS, type TabId } from '../navigation/tabs'
import { useOuvrir } from '../navigation/useOuvrir'
import { useTabMemory } from '../navigation/useTabMemory'
import { MenuDuProfil } from './MenuDuProfil'
import { SelecteurDeMode } from './SelecteurDeMode'
import styles from './TabBar.module.css'

// Les Compagnies se retirent peu à peu (Uriel, 01/11) : plus d'onglet ; leurs fiches restent
// ouvertes par lien (invitations, profils). Qui a droit au Campement (admins et testeurs, pendant
// l'essai) l'a pour accueil, en premier (Uriel, 20/12) : l'Accueil et Messages quittent sa barre,
// le Registre s'ouvre depuis le camp.
type OngletDeLaBarre = 'accueil' | 'carte' | 'codex' | 'messages' | 'campement' | 'compte'
type Onglet = { id: OngletDeLaBarre; label: string }
const onglets = (ids: OngletDeLaBarre[]): Onglet[] =>
  ids.map((id) => ({ id, label: TABS.find((tab) => tab.id === id)?.label ?? id }))
const SANS_LE_CAMP = onglets(['accueil', 'carte', 'codex', 'messages', 'compte'])
const AVEC_LE_CAMP = onglets(['campement', 'carte', 'codex', 'compte'])

// Sur PC, la barre n'a ni Carte ni Accueil (la carte y est toujours là, le sélecteur de mode
// remplace l'entrée) : le curseur se range parmi les autres, et disparaît quand la Carte est active.
const surPC = (onglets: Onglet[]) =>
  onglets.filter((tab) => tab.id !== 'carte' && tab.id !== 'accueil')

const ICONS: Record<Exclude<OngletDeLaBarre, 'compte'>, string> = {
  accueil: accueilIcon,
  carte: carteIcon,
  codex: codexIcon,
  messages: messagesIcon,
  campement: accueilIcon, // le camp est l'accueil : il en prend l'icône (maquette du 20/12)
}

export function TabBar({
  cache,
  onScrollTop,
  onToucher,
}: {
  cache: boolean
  onScrollTop: (tab: TabId) => void
  onToucher: () => void
}) {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const memory = useTabMemory()
  const active = tabOf(pathname)
  const { profil } = useExplorateur(useMonIdentifiant())
  const registre = useRegistreNonLus()
  // Le rouge, pour ce qui m'est adressé : les Murmures non lus et les mentions de moi.
  const pourMoi = useNonLus() + registre.mentions

  const [menuOuvert, setMenuOuvert] = useState(false)
  const surOrdinateur = useSurOrdinateur()
  // Sur PC, le Campement est un mode, à côté de la Carte (sélecteur) : Messages reste dans la barre.
  const avecLeCamp = useMoi()?.essaiDuCamp === true && !surOrdinateur
  const barre = avecLeCamp ? AVEC_LE_CAMP : SANS_LE_CAMP
  const rang = surPC(barre).findIndex((tab) => tab.id === active)
  const ouvrir = useOuvrir()

  function press(pressed: TabId) {
    onToucher()
    // Sur téléphone, le portrait ouvre le menu du profil (Uriel, 07/10), même quand Compte est déjà
    // l'onglet actif ; sur PC, il mène au profil, les autres entrées étant dans la barre.
    if (pressed === 'compte' && !surOrdinateur) {
      setMenuOuvert(true)
      return
    }
    const action = resolveTabPress({ active, pressed, pathname, memory })
    if (action.kind === 'navigate') void navigate(action.to, { state: ROUVERT_PAR_UN_ONGLET })
    else onScrollTop(pressed)
  }

  return (
    <nav
      className={styles.bar}
      aria-label="Navigation principale"
      data-cache={cache ? true : undefined}
      inert={cache}
    >
      {surOrdinateur && <SelecteurDeMode />}
      {/* Les onglets et leur curseur : le curseur se place depuis le haut de CE bloc, pas de la
          barre — le sélecteur de mode, au-dessus, ne le décale pas. */}
      <div className={styles.onglets}>
        {rang >= 0 && (
          <span className={styles.curseur} style={{ '--rang': String(rang) }} aria-hidden="true" />
        )}
        {barre.map((tab) => (
          <Fragment key={tab.id}>
            {/* Le « + » de la carte descend dans la barre, au milieu (maquette du 20/12). */}
            {avecLeCamp && tab.id === 'codex' && (
              <button
                type="button"
                className={styles.plus}
                aria-label="Partager une découverte"
                onClick={() => {
                  onToucher()
                  ouvrir('decouverte')
                }}
              >
                <img src={plus} alt="" />
              </button>
            )}
            <button
              type="button"
              className={styles.tab}
              data-onglet={tab.id}
              aria-current={tab.id === active ? 'page' : undefined}
              onClick={() => {
                press(tab.id)
              }}
            >
              {tab.id === 'compte' ? (
                <span className={styles.avatar} aria-hidden="true">
                  <Avatar url={profil?.avatarUrl ?? null} nom={profil?.nom ?? ''} taille="mini" />
                </span>
              ) : (
                <span
                  className={styles.icon}
                  style={{ '--icone': `url("${ICONS[tab.id]}")` }}
                  aria-hidden="true"
                />
              )}
              <Text variant="libelle">{tab.label}</Text>
              {tab.id === 'messages' && (
                <span className={styles.nonLus}>
                  {/* Rien pour moi : le point brun, si la communauté a parlé. */}
                  {pourMoi > 0 ? (
                    <Pastille count={pourMoi} />
                  ) : (
                    <Pastille count={registre.messages} discrete />
                  )}
                </span>
              )}
            </button>
          </Fragment>
        ))}
      </div>
      {menuOuvert && (
        <MenuDuProfil
          onFermer={() => {
            setMenuOuvert(false)
          }}
        />
      )}
    </nav>
  )
}
