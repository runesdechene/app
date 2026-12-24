/**
 * QUOI     — le Registre (maquette 45:278, spec V2 §10) : un seul fil (Uriel, 21/12), où chaque message
 *            porte la balise de son salon (#PORTEURS, #BUGS ; rien pour #TOUS, qui va de soi). Les gélules du
 *            haut filtrent, toutes cochées d'office ; celles au-dessus du champ choisissent à qui
 *            on écrit, « Tout le monde » d'office. Une colonne dense de messages (le portrait, le nom,
 *            le texte, l'heure à droite), et la barre pour écrire.
 *            On y joint une photo (migration 642) : l'appareil, à gauche du champ.
 * POURQUOI — les gens se perdaient entre les canaux : un fil mêlé, comme autrefois. « Un chat de MMO,
 *            pas une messagerie » : pas de fils. On répond à un message (migration 636) : sa citation
 *            se pose sur la barre. Un nom ouvre le profil, dans Messages, qui reste derrière. On
 *            mentionne avec « @ » (migration 373) : la mention s'affiche en lien, et un message qui me
 *            mentionne est doucement surligné. Un séparateur marque chaque nouveau jour (« Hier »,
 *            « Samedi 26 septembre ») : minuit coupe aussi un groupe. Avec « Tout le monde », les
 *            arrivées (migrations 408, 411) : qui a rejoint EXPLORE, d'affilée en une ligne. Chaque
 *            message se dessine par `LigneMessage`, avec ses émotions (migration 630) ; le sien se
 *            modifie ou se retire (502). Les gélules tiennent sur une ligne qui défile, sans barre
 *            visible ; à la souris, on la tient et on la tire (Uriel, 05/10).
 * ATTENTION — le canal `campement` est celui des Porteurs : le camp est ouvert à tous, son canal non.
 */
import { Fragment, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { useSearchParams } from 'react-router'
import { useGlisser } from '@/shared/hooks/useGlisser'
import { Pastille } from '@/shared/ui/Pastille'
import { CANAUX_FIXES, estUnMot, type Canal, type Mention, type Message } from '../api/lireRegistre'
import { envoyerUnePhoto } from '../api/registre'
import { useColleEnBas } from '../hooks/useColleEnBas'
import { useEnRemontant } from '../hooks/useEnRemontant'
import { useMentions } from '../hooks/useMentions'
import { useCorrespondant } from '../hooks/useMurmures'
import { useQuiEcrit } from '../hooks/useQuiEcrit'
import {
  CAMPEMENT,
  useCanauxDuRegistre,
  useNonLusALouverture,
  useRegistre,
} from '../hooks/useRegistre'
import { entremeler } from '../lib/fil'
import { quiEcrit } from '../lib/ecrit'
import { autreJour, jourDe } from '../lib/jour'
import { estLaSuite } from '../lib/suite'
import { BarreEcrire } from './BarreEcrire'
import { LigneMessage } from './LigneMessage'
import { LignePassage } from './LignePassage'
import { ListeMentions } from './ListeMentions'
import styles from './Registre.module.css'

const INVITES: Record<Canal, string> = {
  general: 'Écrire à tout le monde',
  bugs: 'Signaler un bug, proposer une idée',
  [CAMPEMENT.id]: 'Écrire aux Porteurs',
}
// Les salons, dans cet ordre, en capitales, avec leur « # » (Uriel, 21/12) : on les coche pour les
// voir, on en choisit un pour y écrire.
const SALONS = [
  { id: 'general', nom: '#TOUS' },
  { id: CAMPEMENT.id, nom: '#PORTEURS' },
  { id: 'bugs', nom: '#BUGS' },
]
const BALISES: Record<Canal, 'porteurs' | 'bugs' | undefined> = {
  bugs: 'bugs',
  [CAMPEMENT.id]: 'porteurs',
}
// Marron pour #TOUS, vert pour #PORTEURS, pourpre pour #BUGS (Uriel, 21/12).
const STYLES_DES_GELULES: Record<Canal, string | undefined> = {
  general: styles.filtre,
  bugs: styles.filtreBugs,
  [CAMPEMENT.id]: styles.filtreCompagnie,
}

export function Registre() {
  const canaux = useCanauxDuRegistre()
  const [adresse] = useSearchParams()
  // `?mention=<id>` : le champ s'ouvre avec « @Nom » déjà écrit (« écrire » sur une nouvelle du camp).
  const mentionne = adresse.get('mention')
  const qui = useCorrespondant(mentionne)
  const depart = qui ? { id: qui.id, nom: qui.nom } : undefined
  // `&repond=mot` : la réponse vise son mot du feu, parti au Registre (migration 676).
  const auMot = adresse.get('repond') === 'mot'
  // On attend de savoir si j'ai le canal des Porteurs : le fil se lit d'un coup, avec lui.
  if (canaux === null || (mentionne && !depart))
    return <div className={styles.registre} aria-busy="true" />
  return (
    <div className={styles.registre}>
      <Fil canaux={[...CANAUX_FIXES, ...canaux.map((c) => c.id)]} depart={depart} auMot={auMot} />
    </div>
  )
}

function Fil({
  canaux,
  depart,
  auMot,
}: {
  canaux: Canal[]
  depart: Mention | undefined
  auMot: boolean
}) {
  const glisser = useGlisser()
  const [montres, setMontres] = useState<ReadonlySet<Canal>>(() => new Set(canaux))
  const [canal, setCanal] = useState<Canal>('general') // à qui j'écris
  const {
    messages,
    passages,
    erreur,
    ecrire,
    reagir,
    echecEnvoi,
    modifier,
    retirer,
    retirerPhoto,
  } = useRegistre(canaux, montres)
  const [reponse, setReponse] = useState<Message | null>(null)
  // Venu d'un mot du feu : une fois le fil lu, on répond à son dernier mot, là où il est.
  const [motVise, setMotVise] = useState(auMot)
  if (motVise && depart && messages) {
    const cible = messages.filter((m) => estUnMot(m) && m.auteur.id === depart.id).at(-1)
    setMotVise(false)
    if (cible) {
      setReponse(cible)
      setCanal(cible.canal)
    }
  }
  // Une photo jointe (migration 642) : le fichier choisi et son aperçu, jusqu'à l'envoi.
  const [photo, setPhoto] = useState<{ fichier: File; apercu: string } | null>(null)
  const [envoiPhoto, setEnvoiPhoto] = useState<'en cours' | 'raté' | null>(null)
  const oublierPhoto = () => {
    if (photo) URL.revokeObjectURL(photo.apercu)
    setPhoto(null)
  }
  // Le dernier message reste en vue ; seule la liste défile, le haut et la barre restent fixes.
  const { coller, enBas, descendre } = useColleEnBas()
  // « Gautier écrit… » : le nom se lit parmi les auteurs du fil (migration 640).
  // shortcut: on n'entend écrire que dans le canal où j'écris ; écouter tous les canaux s'il le faut.
  const ecriture = useQuiEcrit(canal)
  const noms = new Map((messages ?? []).map((m) => [m.auteur.id, m.auteur.nom]))
  const phrase = quiEcrit(ecriture.ecrivent.map((id) => noms.get(id) ?? 'Quelqu’un'))
  const visibles = (messages ?? []).filter((m) => montres.has(m.canal))
  // Les messages des autres sur le fil : ce sont eux qu'on n'a pas lus.
  const deLaCommunaute = visibles.filter((m) => !m.moi && m.texte !== null)
  // « Nouveaux messages » : avant le premier non lu à l'ouverture, figé une fois les messages lus.
  const nonLus = useNonLusALouverture(canaux)
  const [premierNonLu, setPremierNonLu] = useState<number | null>()
  if (premierNonLu === undefined && messages) {
    setPremierNonLu(nonLus > 0 ? (deLaCommunaute.at(-nonLus)?.id ?? null) : null)
  }
  // Remonté lire : ce qui arrive depuis se compte sur « ↓ ».
  const dernierId = deLaCommunaute.at(-1)?.id ?? 0
  const [vuJusqua, setVuJusqua] = useState<number>()
  if (enBas && vuJusqua !== undefined) setVuJusqua(undefined)
  if (!enBas && vuJusqua === undefined) setVuJusqua(dernierId)
  const arrives = deLaCommunaute.filter((m) => m.id > (vuJusqua ?? dernierId)).length
  const champ = useRef<HTMLTextAreaElement>(null)
  const [texte, setTexte] = useState(depart ? `@${depart.nom} ` : '')
  const [curseur, setCurseur] = useState(texte.length)
  const mentions = useMentions(texte, curseur, depart)
  const placer = (apres: { texte: string; curseur: number }) => {
    // Le texte s'écrit tout de suite, puis le curseur se pose après « @Nom » : une lettre tapée
    // aussitôt ne le voit jamais revenir en arrière.
    flushSync(() => {
      setTexte(apres.texte)
      setCurseur(apres.curseur)
    })
    champ.current?.setSelectionRange(apres.curseur, apres.curseur)
  }

  // Les arrivées vivent avec « Tout le monde ».
  const fil = entremeler(visibles, montres.has('general') ? passages : [], messages?.[0]?.quand)
  // La suite d'un même auteur, dans le même canal : une autre balise ouvre un autre bloc.
  const laSuite = (avant: Message | undefined, m: Message) =>
    avant?.canal === m.canal && estLaSuite(avant, m)

  // Les 50 dernières lignes d'abord ; les précédentes en remontant.
  const pages = useEnRemontant(fil.length)

  return (
    <>
      <div ref={glisser} className={styles.filtres} role="group" aria-label="Montrer">
        {SALONS.filter(({ id }) => canaux.includes(id)).map(({ id, nom }) => (
          <button
            key={id}
            type="button"
            className={STYLES_DES_GELULES[id]}
            aria-pressed={montres.has(id)}
            onClick={() => {
              const suite = new Set(montres)
              if (!suite.delete(id)) suite.add(id)
              setMontres(suite)
            }}
          >
            {nom}
          </button>
        ))}
      </div>
      {erreur && <p className={styles.alerte}>Le Registre n’a pas pu être lu.</p>}
      <div className={styles.defile}>
        <ol
          ref={coller}
          onScroll={pages.onScroll}
          className={styles.messages}
          aria-label="Registre"
        >
          {fil.slice(pages.debut).map((ligne, rang) => {
            const i = pages.debut + rang
            const nouveauJour = autreJour(fil[i - 1]?.quand, ligne.quand)
            const jour = nouveauJour && (
              <li role="separator" aria-label={jourDe(ligne.quand)} className={styles.jour}>
                {jourDe(ligne.quand)}
              </li>
            )
            if (ligne.sorte === 'arrivees') {
              return (
                <Fragment key={ligne.passages[0]?.id ?? ligne.quand}>
                  {jour}
                  <LignePassage passages={ligne.passages} />
                </Fragment>
              )
            }
            const m = ligne.message
            const avant = fil[i - 1]
            const precedent = avant?.sorte === 'message' ? avant.message : undefined
            // La suite d'un même auteur : sans son nom, serrée ; la fin du groupe porte son portrait.
            const suite = !nouveauJour && laSuite(precedent, m)
            const apres = fil[i + 1]
            const suivant = apres?.sorte === 'message' ? apres.message : undefined
            const fin = !suivant || autreJour(m.quand, suivant.quand) || !laSuite(m, suivant)
            return (
              <Fragment key={m.id}>
                {jour}
                {m.id === premierNonLu && (
                  <li role="separator" className={styles.nouveaux}>
                    Nouveaux messages
                  </li>
                )}
                <LigneMessage
                  message={m}
                  balise={BALISES[m.canal]}
                  suite={suite}
                  fin={fin}
                  onReagir={reagir}
                  onRepondre={(cible) => {
                    setReponse(cible)
                    setCanal(cible.canal) // la réponse part là où l'on a parlé
                    champ.current?.focus()
                  }}
                  onModifier={modifier}
                  onRetirer={retirer}
                  onRetirerPhoto={retirerPhoto}
                />
              </Fragment>
            )
          })}
        </ol>
        {phrase && (
          <p className={styles.ecrit} aria-live="polite">
            {phrase}
          </p>
        )}
        {!enBas && (
          <button
            type="button"
            className={styles.enBas}
            aria-label="Revenir aux derniers messages"
            onClick={descendre}
          >
            <span className={styles.chevron} aria-hidden="true" />
            <span className={styles.arrives}>
              <Pastille count={arrives} />
            </span>
          </button>
        )}
      </div>

      {reponse && (
        <div className={styles.reponse}>
          <p>
            Répondre à <strong>{reponse.auteur.nom}</strong> ·{' '}
            {reponse.texte || (estUnMot(reponse) ? 'un vocal' : '')}
          </p>
          <button
            type="button"
            aria-label="Ne plus répondre"
            onClick={() => {
              setReponse(null)
            }}
          >
            <span className={styles.croix} aria-hidden="true" />
          </button>
        </div>
      )}
      {photo && (
        <div className={styles.apercu} data-envoi={envoiPhoto === 'en cours' || undefined}>
          <img src={photo.apercu} alt="La photo jointe" />
          <button type="button" aria-label="Retirer la photo" onClick={oublierPhoto}>
            <span className={styles.croix} aria-hidden="true" />
          </button>
        </div>
      )}
      {/* À qui j'écris, dans le cadre au-dessus du champ : « Tous » d'office ; les Porteurs, sous
          cadenas pour qui n'en est pas (Uriel, 21/12). */}
      <BarreEcrire
        haut={
          <div className={styles.ecrireA} role="group" aria-label="Écrire à">
            À
            {SALONS.map(({ id, nom }) => {
              const ferme = !canaux.includes(id)
              return (
                <button
                  key={id}
                  type="button"
                  className={STYLES_DES_GELULES[id]}
                  aria-pressed={id === canal}
                  disabled={ferme}
                  aria-label={ferme ? `${nom}, réservé aux Porteurs` : nom}
                  onClick={() => {
                    setCanal(id)
                  }}
                >
                  {ferme && <span className={styles.cadenas} aria-hidden="true" />}
                  {nom}
                </button>
              )
            })}
          </div>
        }
        invite={INVITES[canal] ?? 'Écrire quelque chose'}
        maximum={500}
        pret={photo !== null && envoiPhoto !== 'en cours'}
        onEnvoyer={async (t) => {
          let url: string | null = null
          if (photo) {
            setEnvoiPhoto('en cours')
            try {
              url = await envoyerUnePhoto(photo.fichier)
            } catch (e) {
              setEnvoiPhoto('raté')
              throw e
            }
            setEnvoiPhoto(null)
          }
          await ecrire(canal, t, mentions.mentionsDe(t), reponse?.id ?? null, url)
          mentions.oublier()
          setReponse(null)
          oublierPhoto()
        }}
        avant={
          <label className={styles.joindre} aria-label="Joindre une photo">
            <span className={styles.appareil} aria-hidden="true" />
            <input
              type="file"
              accept="image/*"
              className={styles.fichier}
              onChange={(e) => {
                const fichier = e.target.files?.[0]
                e.target.value = ''
                if (!fichier) return
                oublierPhoto()
                setEnvoiPhoto(null)
                setPhoto({ fichier, apercu: URL.createObjectURL(fichier) })
              }}
            />
          </label>
        }
        saisie={{
          texte,
          champ,
          changer: (t, c) => {
            setTexte(t)
            setCurseur(c)
            if (t.trim()) ecriture.jEcris()
          },
          clavier: (e) => {
            const choisie = mentions.clavier(e)
            if (choisie) placer(mentions.choisir(choisie))
          },
        }}
        dessus={
          mentions.suggestions.length > 0 && (
            <ListeMentions
              personnes={mentions.suggestions}
              actif={mentions.actif}
              onChoisir={(p) => {
                placer(mentions.choisir(p))
              }}
            />
          )
        }
      />
      {envoiPhoto === 'raté' && (
        <p role="alert" className={styles.alerte}>
          La photo n’est pas partie. Réessaie dans un instant.
        </p>
      )}
      {echecEnvoi && (
        <p role="alert" className={styles.alerte}>
          Le message n’est pas parti. Réessaie dans un instant.
        </p>
      )}
    </>
  )
}
