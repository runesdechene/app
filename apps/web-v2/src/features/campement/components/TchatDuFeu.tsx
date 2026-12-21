/**
 * QUOI     — le tchat du feu ouvert dans le camp (maquette du 15/12, « façon Discord ») : rien ne passe
 *            par-dessus, le camp se resserre en une bande à gauche et le tchat prend le reste. En haut
 *            de la bande, la bulle du Registre (un seul fil depuis le 21/12, ouvert d'office), avec ses
 *            messages ratés ; sous le filet, les gens avec qui
 *            on a déjà parlé (plan du 20/12, tranche 3), non-lus en tête : en toucher un ouvre ses Murmures. Un trait de braise glisse jusqu'à ce
 *            qui est ouvert. Un Murmure non lu met sa pastille rouge sur le portrait de qui l'a écrit. La flèche en haut de la bande, ou glisser vers la droite, ramène au camp.
 * POURQUOI — un seul tchat dans l'appli (Uriel, 15/12), et l'instinct d'un Discord : la bande choisit
 *            la conversation, elle ne ferme rien. C'est une adresse (`?tchat=registre` le Registre,
 *            `?tchat=<id>` une conversation) : le retour du navigateur ramène au camp. Le contenu
 *            vient de la zone Messages (`tchat`, posé par la coquille).
 */
import { useDeferredValue, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { useSearchParams } from 'react-router'
import flecheRetour from '@/assets/ui/fleche-retour-claire.svg'
import { useMoi } from '@/shared/hooks/useMoi'
import { Avatar } from '@/shared/ui/Avatar'
import { Pastille } from '@/shared/ui/Pastille'
import { useBalayer } from '../hooks/useBalayer'
import { useCamp } from '../hooks/useCamp'
import { laBande, type Conversation } from '../lib/bande'
import styles from './TchatDuFeu.module.css'

export const REGISTRE = 'registre' // le tchat s'ouvre sur le Registre

// La bande, lue par la zone Messages (la coquille la passe).
export type NonLus = {
  registre: number // les messages ratés du Registre (la bulle)
  conversations: Conversation[] // ceux avec qui on a déjà parlé
}

export function TchatDuFeu({
  tchat,
  nonLus: { registre, conversations },
}: {
  tchat: (ouvertSur: string) => ReactNode // REGISTRE, ou l'id d'une conversation
  nonLus: NonLus
}) {
  const camp = useCamp()
  const moi = useMoi()?.id
  const [adresse, setAdresse] = useSearchParams()
  const ouvertSur = adresse.get('tchat') ?? REGISTRE
  const avec = ouvertSur === REGISTRE ? null : ouvertSur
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
  // Qui est en ligne : ceux qui passent au camp.
  const enLigne = new Set(camp?.presents.filter((p) => p.enLigne).map((p) => p.id))
  // Quelqu'un de nouveau (« Lui écrire ») : son nom vient de qui passe, ou des nouvelles.
  const connu =
    camp?.presents.find((p) => p.id === avec) ?? camp?.nouvelles.find((n) => n.qui.id === avec)?.qui
  const nouveau = connu ? { ...connu, nonLus: 0, quand: '' } : null
  const gens = laBande(conversations, nouveau)
  const correspondant = gens.find((g) => g.id === avec)

  // Le trait de braise se pose sur ce qui est ouvert : sa place se mesure, il y glisse.
  const bande = useRef<HTMLElement>(null)
  // Rien avant la première mesure : il apparaît à sa place au lieu de glisser depuis le haut.
  const [marque, setMarque] = useState<{ haut: number; hauteur: number } | null>(null)
  useLayoutEffect(() => {
    const actif = bande.current?.querySelector<HTMLElement>('[aria-current="true"]')
    setMarque(actif ? { haut: actif.offsetTop, hauteur: actif.offsetHeight } : null)
  }, [ouvertSur, gens.length])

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
        <button
          type="button"
          className={styles.bulle}
          aria-label="Le Registre"
          aria-current={!avec}
          onClick={() => {
            ouvrir(REGISTRE)
          }}
        >
          {avec && (
            <span className={styles.pastille}>
              <Pastille count={registre} />
            </span>
          )}
        </button>
        <span className={styles.filet} />
        <ul className={styles.portraits}>
          {gens
            .filter((g) => g.id !== moi)
            .map((g) => (
              <li key={g.id}>
                <button
                  type="button"
                  className={styles.portrait}
                  aria-label={`Murmurer à ${g.nom}`}
                  aria-current={g.id === avec}
                  data-loin={(!enLigne.has(g.id) && g.id !== avec) || undefined}
                  onClick={() => {
                    ouvrir(g.id)
                  }}
                >
                  <Avatar url={g.avatar} nom={g.nom} taille="petit" />
                  {enLigne.has(g.id) && <span className={styles.enLigne} aria-label="en ligne" />}
                  <span className={styles.pastille}>
                    <Pastille count={g.nonLus} />
                  </span>
                </button>
              </li>
            ))}
        </ul>
      </nav>

      <section className={styles.fenetre} aria-label={avec ? 'Murmures' : 'Le Registre'}>
        <header className={styles.haut}>
          <h2 className={styles.titre}>
            {avec ? (correspondant?.nom ?? 'Murmures') : 'Le Registre'}
          </h2>
          {!avec && camp && (
            <p className={styles.compte}>
              {camp.enLigne} en ligne · {camp.passes} passés aujourd’hui
            </p>
          )}
          {avec && enLigne.has(avec) && <p className={styles.compte}>en ligne</p>}
        </header>
        <div className={styles.contenu}>{dessine && tchat(ouvertSur)}</div>
      </section>
    </div>
  )
}
