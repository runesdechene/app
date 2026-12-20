/**
 * QUOI     — le tchat du feu ouvert dans le camp (maquette du 15/12, « façon Discord ») : rien ne passe
 *            par-dessus, le camp se resserre en une bande à gauche et le tchat prend le reste. En haut
 *            de la bande, une bulle par canal du Registre (maquette du 17/12 : Tout le monde, Bugs, le
 *            Campement, ouvert d'office), chacune avec ses messages ratés, puis le rond des Murmures (la liste des conversations) ; dessous, les portraits
 *            des présents : en toucher un ouvre ses Murmures. Un trait de braise glisse jusqu'à ce
 *            qui est ouvert. Un Murmure non lu met sa pastille rouge sur le portrait de qui l'a écrit, ou
 *            sur le rond des Murmures s'il n'est pas dans la bande. La flèche en haut de la bande, ou glisser vers la droite, ramène au camp.
 * POURQUOI — un seul tchat dans l'appli (Uriel, 15/12), et l'instinct d'un Discord : la bande choisit
 *            la conversation, elle ne ferme rien. C'est une adresse (`?tchat=campement`, `general` ou `bugs` un canal,
 *            `?tchat=murmures` leur liste, `?tchat=<id>` une conversation) : le retour du navigateur ramène au camp. Le contenu
 *            vient de la zone Messages (`tchat`, posé par la coquille).
 */
import { useDeferredValue, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { useSearchParams } from 'react-router'
import flecheRetour from '@/assets/ui/fleche-retour-claire.svg'
import murmure from '@/assets/ui/murmure.svg'
import { useMoi } from '@/shared/hooks/useMoi'
import { Avatar } from '@/shared/ui/Avatar'
import { Pastille } from '@/shared/ui/Pastille'
import { useBalayer } from '../hooks/useBalayer'
import { useCamp } from '../hooks/useCamp'
import styles from './TchatDuFeu.module.css'

// Les canaux du Registre, en bulles : leur nom en titre, une phrase dessous.
const BULLES = [
  { canal: 'general', nom: 'Tout le monde', mot: null, sous: 'Toute la communauté d’Explore' },
  { canal: 'bugs', nom: 'Bugs & suggestions', mot: 'BUGS', sous: 'Ce qui coince, ce qui manque' },
  { canal: 'campement', nom: 'Le Campement', mot: 'CAMP', sous: null }, // dessous, qui est là
]
export const REGISTRE = 'campement' // le camp s'ouvre sur son canal
export const MURMURES = 'murmures'

// Les non-lus de la bande, comptés par la zone Messages (la coquille les passe).
export type NonLus = {
  canaux: Record<string, number> // les messages ratés, canal par canal (les bulles)
  murmures: Record<string, number> // les Murmures non lus de chacun (par id)
}

export function TchatDuFeu({
  tchat,
  canaux,
  murmures,
}: {
  tchat: (ouvertSur: string, canal: string | null) => ReactNode // canal : une bulle du Registre
  canaux: Record<string, number> // les messages ratés de chaque canal
  murmures: Record<string, number>
}) {
  const camp = useCamp()
  const moi = useMoi()?.id
  const [adresse, setAdresse] = useSearchParams()
  const ouvertSur = adresse.get('tchat') ?? REGISTRE
  const bulle = BULLES.find((b) => b.canal === ouvertSur)
  const avec = bulle || ouvertSur === MURMURES ? null : ouvertSur
  const ouvrir = (sur: string) => {
    setAdresse({ tchat: sur }, { replace: true }) // le retour arrière ramène au camp, pas d'un portrait à l'autre
  }
  // Fermer : le tchat glisse d'abord vers la droite, l'adresse change à la fin du mouvement.
  const [ferme, setFerme] = useState(false)
  const fermer = () => {
    setFerme(true)
  }
  const balayer = useBalayer({ droite: fermer })
  // Le panneau s'ouvre d'abord, la conversation se dessine pendant qu'il glisse : React Router
  // change l'adresse en transition, et attendait le Registre entier avant de montrer quoi que ce
  // soit (une seconde au téléphone, Uriel 15/12).
  const dessine = useDeferredValue(true, false)
  const correspondant = camp?.presents.find((p) => p.id === avec)
  // Des Murmures avec quelqu'un qui n'est pas dans la bande : ouverts depuis la liste, elle garde le trait.
  const dansLesMurmures = ouvertSur === MURMURES || (avec !== null && !correspondant)
  const dansLaBande = new Set(camp?.presents.map((p) => p.id))
  const horsDeLaBande = Object.entries(murmures)
    .filter(([id]) => !dansLaBande.has(id))
    .reduce((total, [, n]) => total + n, 0)

  // Le trait de braise se pose sur ce qui est ouvert : sa place se mesure, il y glisse.
  const bande = useRef<HTMLElement>(null)
  // Rien avant la première mesure : il apparaît à sa place au lieu de glisser depuis le haut.
  const [marque, setMarque] = useState<{ haut: number; hauteur: number } | null>(null)
  useLayoutEffect(() => {
    const actif = bande.current?.querySelector<HTMLElement>('[aria-current="true"]')
    setMarque(actif ? { haut: actif.offsetTop, hauteur: actif.offsetHeight } : null)
  }, [ouvertSur, camp])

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
      <nav ref={bande} className={styles.bande} aria-label="Le tchat du camp">
        <button
          type="button"
          className={styles.retour}
          aria-label="Retour au campement"
          onClick={fermer}
        >
          <img src={flecheRetour} alt="" width={24} height={24} />
        </button>
        {marque && (
          <span
            className={styles.marque}
            style={{ '--y': `${String(marque.haut)}px`, '--mesure': `${String(marque.hauteur)}px` }}
          />
        )}
        {BULLES.map((b) => (
          <button
            key={b.canal}
            type="button"
            className={styles.bulle}
            data-canal={b.canal}
            aria-label={b.nom}
            aria-current={b === bulle}
            onClick={() => {
              ouvrir(b.canal)
            }}
          >
            {b.mot}
            {b !== bulle && (
              <span className={styles.pastille}>
                <Pastille count={canaux[b.canal] ?? 0} />
              </span>
            )}
          </button>
        ))}
        <button
          type="button"
          className={styles.rondSombre}
          aria-label="Les murmures"
          aria-current={dansLesMurmures}
          onClick={() => {
            ouvrir(MURMURES)
          }}
          style={{ '--icone': `url("${murmure}")` }}
        >
          <span className={styles.pastille}>
            <Pastille count={horsDeLaBande} />
          </span>
        </button>
        <span className={styles.filet} />
        <ul className={styles.portraits}>
          {camp?.presents.map((p) => (
            <li key={p.id}>
              {p.id === moi ? (
                <span className={styles.portrait} data-loin={!p.enLigne || undefined}>
                  <Avatar url={p.avatar} nom={p.nom} taille="petit" />
                </span>
              ) : (
                <button
                  type="button"
                  className={styles.portrait}
                  aria-label={`Murmurer à ${p.nom}`}
                  aria-current={p.id === avec}
                  data-loin={(!p.enLigne && p.id !== avec) || undefined}
                  onClick={() => {
                    ouvrir(p.id)
                  }}
                >
                  <Avatar url={p.avatar} nom={p.nom} taille="petit" />
                  {p.enLigne && <span className={styles.enLigne} aria-label="en ligne" />}
                  <span className={styles.pastille}>
                    <Pastille count={murmures[p.id] ?? 0} />
                  </span>
                </button>
              )}
            </li>
          ))}
        </ul>
      </nav>

      <section className={styles.fenetre} aria-label={avec ? 'Murmures' : 'Le Registre'}>
        <header className={styles.haut}>
          <h2 className={styles.titre}>{bulle?.nom ?? titreDe(ouvertSur, correspondant?.nom)}</h2>
          {bulle?.sous && <p className={styles.compte}>{bulle.sous}</p>}
          {ouvertSur === REGISTRE && camp && (
            <p className={styles.compte}>
              {camp.enLigne} en ligne · {camp.passes} passés aujourd’hui
            </p>
          )}
          {ouvertSur === MURMURES && <p className={styles.compte}>Ce qu’on se dit à voix basse.</p>}
          {correspondant?.enLigne && <p className={styles.compte}>en ligne</p>}
        </header>
        <div className={styles.contenu}>{dessine && tchat(ouvertSur, bulle?.canal ?? null)}</div>
      </section>
    </div>
  )
}

function titreDe(ouvertSur: string, nom: string | undefined) {
  if (ouvertSur === MURMURES) return 'Les murmures'
  return nom ?? 'Murmures'
}
