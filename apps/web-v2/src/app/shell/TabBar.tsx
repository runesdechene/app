/**
 * QUOI     — la barre : Accueil · Carte · Codex · Messages (ou Campement) · Compte ; sur PC, le sélecteur de
 *            mode puis Codex · Messages · Compte ; icône
 *            gravée + libellé, lisière de forêt au-dessus ;
 *            l'onglet Compte montre l'avatar de l'Explorateur à la place d'une icône.
 * POURQUOI — un toucher est traduit par resolveTabPress (règles mobiles) puis appliqué ici.
 *            Sur PC, un fond clair glisse jusqu'à l'onglet actif : un seul élément, le curseur,
 *            déplacé en CSS selon son rang (`--rang`), comme la brique Segments.
 * ATTENTION — ce sont des <button>, pas des <a> : un onglet n'ouvre pas toujours son adresse
 *            (mémoire, double toucher ; sur téléphone, le portrait ouvre le menu du profil). aria-current marque l'onglet actif pour les lecteurs
 *            d'écran. Les icônes sont décoratives (aria-hidden) : le libellé porte le nom.
 *            L'onglet Messages (ou Campement) porte la pastille des non-lus, posée sur son icône.
 */
import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { useExplorateur } from '@/features/compte/hooks/useExplorateur'
import { useMonIdentifiant } from '@/features/compte/hooks/useMonIdentifiant'
import { useNonLus } from '@/features/messages/hooks/useMurmures'
import { useRegistreNonLus } from '@/features/messages/hooks/useRegistre'
import accueilIcon from '@/assets/ui/onglet-accueil.png'
import carteIcon from '@/assets/ui/onglet-carte.svg'
import campementIcon from '@/assets/ui/onglet-campement.svg'
import codexIcon from '@/assets/ui/onglet-codex.svg'
import messagesIcon from '@/assets/ui/onglet-messages.svg'
import { Avatar } from '@/shared/ui/Avatar'
import { Pastille } from '@/shared/ui/Pastille'
import { Text } from '@/shared/ui/Text'
import { useMoi } from '@/shared/hooks/useMoi'
import { useSurOrdinateur } from '@/shared/hooks/useSurOrdinateur'
import { ROUVERT_PAR_UN_ONGLET } from '../navigation/closeDetail'
import { resolveTabPress, tabOf, TABS, type TabId } from '../navigation/tabs'
import { useTabMemory } from '../navigation/useTabMemory'
import { MenuDuProfil } from './MenuDuProfil'
import { SelecteurDeMode } from './SelecteurDeMode'
import styles from './TabBar.module.css'

// Les Compagnies se retirent peu à peu (Uriel, 01/11) : plus d'onglet ; leurs fiches restent
// ouvertes par lien (invitations, profils). Messages revient dans la barre, à la place du
// Campement, encore inutilisé (Uriel, 05/11 : les gens le préféraient en bas). Qui a droit au
// Campement (admins et testeurs, pendant l'essai) l'a à la place de Messages : le Registre s'y
// ouvre à côté du camp (Uriel, 15/12).
const DANS_LA_BARRE = ['accueil', 'carte', 'codex', 'messages', 'campement', 'compte'] as const
type OngletDeLaBarre = (typeof DANS_LA_BARRE)[number]
const ONGLETS = TABS.filter((tab): tab is (typeof TABS)[number] & { id: OngletDeLaBarre } =>
  (DANS_LA_BARRE as readonly TabId[]).includes(tab.id),
)
const SANS_LE_CAMP = ONGLETS.filter((tab) => tab.id !== 'campement')
const AVEC_LE_CAMP = ONGLETS.filter((tab) => tab.id !== 'messages')

// Sur PC, la barre n'a ni Carte ni Accueil (la carte y est toujours là, le sélecteur de mode
// remplace l'entrée) : le curseur se range parmi les autres, et disparaît quand la Carte est active.
const surPC = (onglets: typeof ONGLETS) =>
  onglets.filter((tab) => tab.id !== 'carte' && tab.id !== 'accueil')

const ICONS: Record<Exclude<OngletDeLaBarre, 'compte'>, string> = {
  accueil: accueilIcon,
  carte: carteIcon,
  codex: codexIcon,
  messages: messagesIcon,
  campement: campementIcon,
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
  const onglets = useMoi()?.essaiDuCamp === true && !surOrdinateur ? AVEC_LE_CAMP : SANS_LE_CAMP
  const rang = surPC(onglets).findIndex((tab) => tab.id === active)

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
        {onglets.map((tab) => (
          <button
            key={tab.id}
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
            {(tab.id === 'messages' || tab.id === 'campement') && (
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
