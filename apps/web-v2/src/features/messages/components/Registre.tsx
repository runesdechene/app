/**
 * QUOI     — le Registre (maquette 45:278, spec V2 §10) : un canal à la fois (maquette du 17/12), une
 *            colonne dense de messages (le portrait, le nom, le texte, l'heure à droite), et la barre
 *            pour écrire dans ce canal.
 *            On y joint une photo (migration 642) : l'appareil, à gauche du champ.
 * POURQUOI — « un chat de MMO, pas une messagerie » : pas de fils. Au camp, les bulles de la bande
 *            choisissent le canal (`canal`) ; dans les Messages, les gélules du haut (`?canal=`, « Tout
 *            le monde » d'office). On répond à un message (migration 636) : sa citation se pose sur la
 *            barre. Un nom ouvre le profil, dans Messages, qui reste derrière. On mentionne avec
 *            « @ » (migration 373) : la mention s'affiche en lien, et un message qui me mentionne
 *            est doucement surligné. Un séparateur marque chaque nouveau jour (« Hier », « Samedi 26
 *            septembre ») : minuit coupe aussi un groupe. Dans « Tout le monde », les arrivées
 *            (migrations 408, 411) : qui a rejoint EXPLORE, d'affilée en une ligne. Chaque message se
 *            dessine par `LigneMessage`, avec ses émotions (migration 630) ; le sien se modifie ou se
 *            retire (502). Les gélules tiennent sur une ligne qui défile, sans barre visible ; à la
 *            souris, on la tient et on la tire (Uriel, 05/10).
 */
import { Fragment, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { useSearchParams } from 'react-router'
import { useGlisser } from '@/shared/hooks/useGlisser'
import { Pastille } from '@/shared/ui/Pastille'
import { teinteCompagnie } from '@/shared/lib/teinte'
import { CANAUX_FIXES, type Canal, type Mention, type Message } from '../api/lireRegistre'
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

const NOMS: Record<Canal, string> = {
  general: 'Tout le monde',
  bugs: 'Bugs & suggestions',
  [CAMPEMENT.id]: CAMPEMENT.nom,
}
const INVITES: Record<Canal, string> = {
  general: 'Écrire à tout le monde',
  bugs: 'Signaler un bug, proposer une idée',
  [CAMPEMENT.id]: 'Écrire au camp',
}
const STYLES_DES_GELULES: Record<Canal, string | undefined> = {
  general: styles.filtre,
  bugs: styles.filtreBugs,
  [CAMPEMENT.id]: styles.filtreCompagnie,
}

export function Registre({ canal }: { canal?: Canal }) {
  const canaux = useCanauxDuRegistre()
  const [adresse, setAdresse] = useSearchParams()
  const glisser = useGlisser()
  // `?mention=<id>` : le champ s'ouvre avec « @Nom » déjà écrit (« écrire » sur une nouvelle du camp).
  const mentionne = adresse.get('mention')
  const qui = useCorrespondant(mentionne)
  const depart = qui ? { id: qui.id, nom: qui.nom } : undefined
  // On attend de savoir si j'ai le canal du camp : le fil se lit d'un coup, avec lui.
  if (canaux === null || (mentionne && !depart))
    return <div className={styles.registre} aria-busy="true" />
  const ids = [...CANAUX_FIXES, ...canaux.map((c) => c.id)]
  const ouvert = canal ?? ids.find((id) => id === adresse.get('canal')) ?? 'general'
  return (
    <div className={styles.registre}>
      {canal === undefined && (
        <div ref={glisser} className={styles.filtres} role="group" aria-label="Canaux">
          {ids.map((c) => (
            <button
              key={c}
              type="button"
              className={STYLES_DES_GELULES[c]}
              style={c === CAMPEMENT.id ? teinteCompagnie(CAMPEMENT.couleur) : undefined}
              aria-pressed={c === ouvert}
              onClick={() => {
                setAdresse({ canal: c }, { replace: true })
              }}
            >
              {NOMS[c]}
            </button>
          ))}
        </div>
      )}
      {/* Un autre canal repart d'un champ vide, sans réponse en cours. */}
      <Fil key={ouvert} canaux={ids} canal={ouvert} depart={depart} />
    </div>
  )
}

function Fil({
  canaux,
  canal,
  depart,
}: {
  canaux: Canal[]
  canal: Canal
  depart: Mention | undefined
}) {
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
  } = useRegistre(canaux, canal)
  const [reponse, setReponse] = useState<Message | null>(null)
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
  const ecriture = useQuiEcrit(canal)
  const noms = new Map((messages ?? []).map((m) => [m.auteur.id, m.auteur.nom]))
  const phrase = quiEcrit(ecriture.ecrivent.map((id) => noms.get(id) ?? 'Quelqu’un'))
  // Les messages des autres dans ce canal : ce sont eux qu'on n'a pas lus.
  const deLaCommunaute = (messages ?? []).filter(
    (m) => m.canal === canal && !m.moi && m.texte !== null,
  )
  // « Nouveaux messages » : avant le premier non lu à l'ouverture, figé une fois les messages lus.
  const nonLus = useNonLusALouverture(canal)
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

  // Les arrivées vivent dans « Tout le monde ».
  const fil = entremeler(
    (messages ?? []).filter((m) => m.canal === canal),
    canal === 'general' ? passages : [],
    messages?.[0]?.quand,
  )

  // Les 50 dernières lignes d'abord ; les précédentes en remontant.
  const pages = useEnRemontant(fil.length)

  return (
    <>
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
            const suite = !nouveauJour && estLaSuite(precedent, m)
            const apres = fil[i + 1]
            const suivant = apres?.sorte === 'message' ? apres.message : undefined
            const fin = !suivant || autreJour(m.quand, suivant.quand) || !estLaSuite(m, suivant)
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
                  suite={suite}
                  fin={fin}
                  onReagir={reagir}
                  onRepondre={(cible) => {
                    setReponse(cible)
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
            Répondre à <strong>{reponse.auteur.nom}</strong> · {reponse.texte}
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
      <BarreEcrire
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
