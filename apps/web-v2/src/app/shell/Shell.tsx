/**
 * QUOI     — la coquille : logotype, le scanner (téléphone) et la cloche (et sur PC les énigmes, la coupe, la boutique, l'engrenage, la
 *            sortie ; au camp, sur téléphone, la goutte du Registre), barre d'onglets, les cinq écrans
 *            racines, le détail, et sur desktop le tiroir et son bouton pour le replier.
 * POURQUOI — les cinq écrans restent MONTÉS : leur état et leur défilement survivent au
 *            changement d'onglet sans aucun code de restauration. Sur mobile, seul l'actif est
 *            visible. Sur desktop, la carte reste toujours là et l'onglet actif (ou un détail)
 *            s'ouvre dans un tiroir à côté (spec socle §4bis, Uriel 28/09). Le JavaScript dit
 *            ce qui est ouvert (`disposition`) ; le CSS place selon la largeur.
 *            Le tiroir se replie sans jamais se fermer (comme la V1) : c'est un réglage de la
 *            vue, pas une adresse. Replié sur une adresse, il se rouvre dès qu'on en change ou
 *            qu'on touche un onglet.
 * ATTENTION — chaque écran racine est son propre conteneur de défilement (voir le CSS) ; c'est
 *            lui qu'on remonte au double toucher, pas la fenêtre.
 */
import {
  lazy,
  Suspense,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { Navigate, Outlet, useLocation, useNavigate, useSearchParams } from 'react-router'
import { Entree } from '@/features/accueil/components/Entree'
import { GeluleActivite } from '@/features/accueil/components/GeluleActivite'
import { useExplorateur } from '@/features/compte/hooks/useExplorateur'
import { useRetablirPush } from '@/features/compte/hooks/useRetablirPush'
import { useMonIdentifiant } from '@/features/compte/hooks/useMonIdentifiant'
import { JaugeEnergie } from '@/features/energie/components/JaugeEnergie'
import { CompteScreen } from '@/features/compte/components/CompteScreen'
import { MessagesScreen } from '@/features/messages/components/MessagesScreen'
import { Conversation } from '@/features/messages/components/Conversation'
import { ListeMurmures } from '@/features/messages/components/ListeMurmures'
import { Registre } from '@/features/messages/components/Registre'
import { usePrechargerRegistre, useRegistreNonLus } from '@/features/messages/hooks/useRegistre'
import { useFils, useNonLus } from '@/features/messages/hooks/useMurmures'
import { CodexScreen } from '@/features/codex/components/CodexScreen'
import { CampementScreen } from '@/features/campement/components/CampementScreen'
import { MURMURES, REGISTRE } from '@/features/campement/components/TchatDuFeu'
import { PageCompagnies } from '@/features/compagnies/components/PageCompagnies'
import { seDeconnecter } from '@/features/compte/api/session'
import { InvitationPosition } from '@/features/carte/components/InvitationPosition'
import { usePreparerLaCarte } from '@/features/carte/hooks/usePreparerLaCarte'
import { useSignalerPresence } from '@/features/lieu/hooks/useSignalerPresence'
import { useSuivrePosition } from '@/shared/hooks/useSuivrePosition'
import { useEnvoyerPins, useMesPinsCharges } from '@/features/pin/hooks/usePins'
import { useNonLues } from '@/features/notifications/hooks/useNotifications'
import { debloquerSon } from '@/shared/lib/son'
import { BOUTIQUE_URL } from '@/shared/lib/boutique'
import boutique from '@/assets/ui/boutique.webp'
import cloche from '@/assets/ui/cloche.svg'
import coupe from '@/assets/ui/coupe.svg'
import embleme from '@/assets/ui/embleme.png'
import engrenage from '@/assets/ui/engrenage.svg'
import enigmes from '@/assets/ui/menu-enigmes.svg'
import logotype from '@/assets/ui/logotype.webp'
import messages from '@/assets/ui/onglet-messages.svg'
import replier from '@/assets/ui/replier.svg'
import scanner from '@/assets/ui/scanner.svg'
import sortie from '@/assets/ui/sortie.svg'
import { RacineDesFeuilles } from '@/shared/ui/racineDesFeuilles'
import { Pastille } from '@/shared/ui/Pastille'
import { VERSION } from '@/shared/lib/version'
import { useSurOrdinateur } from '@/shared/hooks/useSurOrdinateur'
import { disposition } from '../navigation/disposition'
import { useOuvrir } from '../navigation/useOuvrir'
import { TABS, type TabId } from '../navigation/tabs'
import { InvitationInstaller } from '../InvitationInstaller'
import { InvitationNotifications } from '../InvitationNotifications'
import { useMoi } from '@/shared/hooks/useMoi'
import { TabBar } from './TabBar'
import styles from './Shell.module.css'

const SCREENS: Record<TabId, () => ReactNode> = {
  accueil: Entree,
  carte: CarteDeLaCoquille,
  codex: CodexScreen,
  campement: CampementAvecSonTchat,
  messages: MessagesScreen,
  compagnies: PageCompagnies,
  compte: CompteScreen,
}

// Le Campement et le tchat à côté (le Registre, ou les Murmures d'un portrait) : un seul tchat dans
// l'appli, celui de la zone Messages.
function CampementAvecSonTchat() {
  const { canaux } = useRegistreNonLus()
  const fils = useFils().fils ?? []
  // La bande du tchat : les messages ratés de chaque canal, les Murmures non lus de chacun.
  const nonLus = { canaux, murmures: Object.fromEntries(fils.map((f) => [f.avec.id, f.nonLus])) }
  usePrechargerRegistre()
  return (
    <CampementScreen
      tchat={(sur, canal) => {
        if (canal) return <Registre canal={canal} />
        if (sur === MURMURES) return <ListeMurmures lien={(id) => `?tchat=${id}`} titre={false} />
        return <Conversation key={sur} avec={sur} />
      }}
      nonLus={nonLus}
    />
  )
}

// La carte et son moteur (MapLibre, le plus gros morceau de l'app) ne se chargent qu'à l'ouverture
// de la carte : le premier écran répond sans attendre.
const CarteScreen = lazy(() =>
  import('@/features/carte/components/CarteScreen').then((m) => ({ default: m.CarteScreen })),
)
// Sur place, « Marquer ma visite » et le parcours de la revendication (zone lieu) : chargés avec la carte.
const BoutonAPortee = lazy(() =>
  import('@/features/lieu/components/BoutonAPortee').then((m) => ({ default: m.BoutonAPortee })),
)

// La carte de la coquille : la jauge d'énergie sous la recherche, soi (portrait, nom, titres
// portés ; le toucher ouvre son profil), et le « + »
// qui ouvre l'ajout (Uriel, 05/10 : le seul « + », sur la carte, téléphone comme PC). Pendant l'essai
// du camp, au téléphone, il est descendu dans la barre (20/12).
function CarteDeLaCoquille() {
  const surOrdinateur = useSurOrdinateur()
  const plusDansLaBarre = useMoi()?.essaiDuCamp === true && !surOrdinateur
  const monId = useMonIdentifiant()
  const { profil } = useExplorateur(monId)
  const ouvrir = useOuvrir()
  const navigate = useNavigate()
  // Mes pins sur la carte (seulement ceux que le serveur connaît) ; « Voir sur la carte » arrive
  // par /carte?pin=<id> : la carte s'y centre, puis la demande est retirée.
  const charges = useMesPinsCharges()
  const pins = useMemo(() => (charges ?? []).filter((p) => !p.enAttente), [charges])
  const mesPins = useMemo(() => pins.map(({ id, point, jours }) => ({ id, point, jours })), [pins])
  const [recherche, setRecherche] = useSearchParams()
  const centrerSur = pins.find((p) => p.id === recherche.get('pin'))?.point
  return (
    <Suspense fallback={null}>
      <CarteScreen
        mesPins={mesPins}
        onToucherPin={(id) => {
          void navigate(`/carte/ajouter/pin/${id}`)
        }}
        centrerSur={centrerSur}
        onCentre={() => {
          setRecherche(
            (p) => {
              p.delete('pin')
              return p
            },
            { replace: true },
          )
        }}
        sousLaRecherche={
          <>
            <JaugeEnergie />
            <GeluleActivite />
          </>
        }
        surPlace={(lieux, signaler) => (
          // Son propre Suspense : le bouton qui se charge ne cache pas la carte.
          <Suspense fallback={null}>
            <BoutonAPortee
              lieux={lieux}
              monNom={profil?.nom ?? ''}
              onAPortee={signaler}
              onVoirLeLieu={(id) => {
                void navigate(`/carte/lieu/${id}`)
              }}
            />
          </Suspense>
        )}
        soi={
          profil && monId
            ? {
                id: monId,
                nom: profil.nom,
                avatar: profil.avatarUrl,
                titres: profil.titres.map((t) => t.nom).join(' · ') || null,
              }
            : null
        }
        onAjouter={
          plusDansLaBarre
            ? undefined
            : () => {
                ouvrir('ajouter')
              }
        }
      />
    </Suspense>
  )
}

export function Shell() {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const [adresse] = useSearchParams()
  // Tant que l'app est ouverte : la position suivie, et partagée (carte des autres, compagnons).
  useSuivrePosition()
  useSignalerPresence()
  useEnvoyerPins() // les pins posés sans réseau partent dès qu'il revient
  useRetablirPush() // la base retrouve l'adresse push de ce téléphone
  // Au téléphone, l'app s'ouvre sur l'Accueil : la carte se prépare derrière.
  usePreparerLaCarte()
  const nonLues = useNonLues()
  const essai = useMoi()?.essaiDuCamp === true
  const { actif: active, detail, feuille, tiroir } = disposition(pathname)
  const overlayOpen = detail || feuille
  // Le Registre ouvert à côté du camp prend toute la hauteur : la barre descend (Uriel, 15/12).
  const tchatOuvert = active === 'campement' && adresse.has('tchat')
  // L'adresse sur laquelle on a replié le tiroir : ailleurs, il est déplié.
  const [replieSur, setReplieSur] = useState<string | null>(null)
  const tiroirVisible = tiroir && replieSur !== pathname
  // Le dernier onglet ouvert dans le tiroir : « déplier » depuis la Carte y ramène.
  const [dernierTiroir, setDernierTiroir] = useState<TabId>('codex')
  // La coquille elle-même : toutes les feuilles s'y posent, leur voile couvre toute l'app.
  const [racine, setRacine] = useState<HTMLDivElement | null>(null)
  if (active !== null && active !== 'carte' && active !== 'campement' && active !== dernierTiroir)
    setDernierTiroir(active)
  // Un onglet ne démarre qu'à sa première visite, puis reste monté (il garde sa place) : à
  // l'ouverture, seul l'écran regardé charge ses images et ses données. Sur ordinateur, la carte
  // est toujours visible derrière le tiroir : elle démarre d'emblée.
  const [visites, setVisites] = useState<ReadonlySet<TabId>>(() => new Set(active ? [active] : []))
  if (active !== null && !visites.has(active)) setVisites(new Set([...visites, active]))
  const surOrdinateur = useSurOrdinateur()
  // Sur PC, le Campement prend la place de la carte, et le tiroir montre les Messages à côté
  // (maquette PC, 14/12).
  const campSurPC = surOrdinateur && active === 'campement'
  const visible = (id: TabId) => id === active || id === 'carte' || (campSurPC && id === 'messages')
  const monte = (id: TabId) => visites.has(id) || (surOrdinateur && visible(id))
  const scrollers = useRef<Partial<Record<TabId, HTMLElement | null>>>({})
  const boutonNotifications = useRef<HTMLButtonElement>(null)
  const overlayWasOpen = useRef(false)
  const ouvrePar = useRef<HTMLElement | null>(null)
  const ouvrir = useOuvrir()

  // Le bouton qui ouvre un détail ou une feuille (le « + » de la carte, la cloche…) : relevé
  // avant que la feuille ne prenne le focus — un effet de mise en page passe avant les siens.
  useLayoutEffect(() => {
    if (!overlayWasOpen.current && overlayOpen) {
      ouvrePar.current =
        document.activeElement instanceof HTMLElement ? document.activeElement : null
    }
  }, [overlayOpen])

  // À la fermeture, le focus lui revient — à la cloche s'il n'est plus là — au lieu de se perdre
  // en haut de la page (clavier, lecteur d'écran).
  useEffect(() => {
    if (overlayWasOpen.current && !overlayOpen) {
      const retour = ouvrePar.current?.isConnected ? ouvrePar.current : boutonNotifications.current
      retour?.focus()
    }
    overlayWasOpen.current = overlayOpen
  }, [overlayOpen])

  function scrollTop(tab: TabId) {
    scrollers.current[tab]?.scrollTo({ top: 0, behavior: 'smooth' })
  }

  // Sur PC, la carte est toujours là : pas d'entrée à choisir, et le Campement n'est ouvert qu'aux
  // admins et à leurs testeurs pendant l'essai : sinon /accueil et /campement mènent à la carte.
  if (surOrdinateur && (active === 'accueil' || (active === 'campement' && !essai)))
    return <Navigate to="/carte" replace />
  // Pendant l'essai, au téléphone, le camp est l'accueil (Uriel, 20/12) : l'entrée à trois portes
  // mène au camp ; ce qui s'ouvre par-dessus elle (/accueil/lieu/…) reste où il est.
  if (!surOrdinateur && essai && pathname === '/accueil')
    return <Navigate to="/campement" replace />

  return (
    <RacineDesFeuilles value={racine}>
      <div
        ref={setRacine}
        className={styles.shell}
        data-tiroir={tiroirVisible ? 'open' : undefined}
        data-accueil={active === 'accueil' ? true : undefined}
        data-tchat={tchatOuvert ? true : undefined}
      >
        {/* Desktop seulement (le CSS le cache sur mobile), comme la V1. */}
        <button
          type="button"
          className={styles.replier}
          aria-label={tiroirVisible ? 'Replier le panneau' : 'Déplier le panneau'}
          aria-expanded={tiroirVisible}
          onClick={() => {
            if (tiroirVisible) setReplieSur(pathname)
            else if (tiroir) setReplieSur(null)
            else void navigate(`/${dernierTiroir}`)
          }}
        >
          <img src={replier} alt="" />
        </button>
        {/* Le logotype en entier sur mobile ; l'emblème seul dans la barre verticale du desktop. */}
        <img className={styles.logo} src={logotype} alt="Runes de Chêne" />
        <img className={styles.embleme} src={embleme} alt="Runes de Chêne" />
        {/* Uriel, 01/10 : le numéro qui dit que le dernier déploiement est arrivé. */}
        <span className={styles.version}>{VERSION}</span>
        <div className={styles.actions}>
          {/* Sur PC, les énigmes et les titres au-dessus de la cloche, les préférences et la sortie
              dessous (Uriel, 07/10) ; sur téléphone, ils vivent dans le menu du profil. */}
          {surOrdinateur && (
            <>
              <button
                type="button"
                className={styles.action}
                aria-label="Les énigmes"
                onClick={() => {
                  ouvrir('enigmes')
                }}
              >
                <img src={enigmes} alt="" />
              </button>
              <button
                type="button"
                className={styles.action}
                aria-label="Tous les titres"
                onClick={() => {
                  ouvrir('titres')
                }}
              >
                <img src={coupe} alt="" />
              </button>
            </>
          )}
          {/* Le scanner (spec 2026-10-09-v2-scan) : ce toucher débloque aussi le son du bip (Safari).
              Téléphone seulement : on ne vise pas un t-shirt avec un PC (Uriel, 05/11). */}
          {!surOrdinateur && (
            <button
              type="button"
              className={styles.action}
              aria-label="Scanner un Fragment"
              onClick={() => {
                debloquerSon()
                void navigate('/scan')
              }}
            >
              <img src={scanner} alt="" />
            </button>
          )}
          <button
            ref={boutonNotifications}
            type="button"
            className={styles.action}
            aria-label="Notifications"
            onClick={() => {
              ouvrir('notifications')
            }}
          >
            <img src={cloche} alt="" />
            <span className={styles.nonLues}>
              <Pastille count={nonLues} />
            </span>
          </button>
          {active === 'campement' && !surOrdinateur && <GoutteDuRegistre />}
          {surOrdinateur && (
            <>
              {/* La boutique à portée de clic, comme dans la V1 (Uriel, 05/11). */}
              <a
                className={styles.action}
                href={BOUTIQUE_URL}
                target="_blank"
                rel="noopener"
                aria-label="La boutique"
              >
                <img src={boutique} alt="" />
              </a>
              <button
                type="button"
                className={styles.action}
                aria-label="Préférences"
                onClick={() => {
                  ouvrir('preferences')
                }}
              >
                <img src={engrenage} alt="" />
              </button>
              <button
                type="button"
                className={styles.action}
                aria-label="Se déconnecter"
                onClick={() => {
                  // La garde d'accès voit la session tomber et renvoie vers la V1 ; un échec laisse
                  // simplement la session ouverte.
                  void seDeconnecter().catch(() => undefined)
                }}
              >
                <img src={sortie} alt="" />
              </button>
            </>
          )}
        </div>
        <main className={styles.main}>
          {TABS.map(({ id, label }) => {
            const Screen = SCREENS[id]
            return (
              // La carte n'est jamais cachée : sur desktop elle reste derrière le tiroir ; sur
              // mobile, le CSS la masque quand un autre onglet est actif.
              <section
                key={id}
                aria-label={label}
                hidden={!visible(id)}
                data-ecran={id}
                data-derriere={id === 'carte' && active !== 'carte' ? '' : undefined}
                className={styles.screen}
                ref={(element) => {
                  scrollers.current[id] = element
                }}
              >
                {monte(id) && <Screen />}
              </section>
            )
          })}
        </main>
        <Outlet />
        {/* Une seule fois, si la position n'a jamais été demandée : sans elle, invisible. */}
        <InvitationPosition />
        {/* Tant que l'appli n'est pas installée, à chaque ouverture, après celle de la position. */}
        <InvitationInstaller />
        {/* Puis, une fois l'installation réglée, les notifications (et leur récompense). */}
        <InvitationNotifications />
        {/* L'Accueil est une entrée plein écran : ses portes mènent aux onglets, sans barre (Uriel, 02/12). */}
        {active !== 'accueil' && (
          <TabBar
            cache={tchatOuvert}
            onScrollTop={scrollTop}
            onToucher={() => {
              setReplieSur(null)
            }}
          />
        )}
      </div>
    </RacineDesFeuilles>
  )
}

// Au camp, sur téléphone : la goutte du Registre, après la cloche (maquette du 20/12). Elle porte
// les non-lus comme l'onglet Messages : le rouge pour moi (Murmures, mentions), sinon un point brun
// si la communauté a parlé.
function GoutteDuRegistre() {
  const [, setAdresse] = useSearchParams()
  const registre = useRegistreNonLus()
  const pourMoi = useNonLus() + registre.mentions
  return (
    <button
      type="button"
      className={styles.action}
      aria-label="Ouvrir le Registre"
      onClick={() => {
        setAdresse({ tchat: REGISTRE })
      }}
    >
      <img src={messages} alt="" />
      <span className={styles.nonLues}>
        {pourMoi > 0 ? (
          <Pastille count={pourMoi} />
        ) : (
          <Pastille count={registre.messages} discrete />
        )}
      </span>
    </button>
  )
}
