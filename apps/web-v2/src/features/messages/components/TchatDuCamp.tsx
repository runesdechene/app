/**
 * QUOI     — le tchat du feu (maquette du 15/12) : le canal du Campement (migration 620), ouvert dans
 *            le camp à côté de la bande des portraits. Les messages comme au Registre (portrait,
 *            nom, cœurs, « @Nom »), la barre pour écrire en bas.
 * POURQUOI — le même canal que la gélule « Campement » du Registre : on parle au même feu, du camp
 *            comme des Messages. En direct par le signal du camp (migration 626).
 * ATTENTION — `mention` : un portrait touché dans la bande. Chaque toucher en donne un nouvel objet,
 *            qui ajoute « @Nom » au bout du message.
 */
import { Fragment, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import type { Mention } from '../api/lireRegistre'
import { useColleEnBas } from '../hooks/useColleEnBas'
import { useMentions } from '../hooks/useMentions'
import { useRegistre } from '../hooks/useRegistre'
import { autreJour, jourDe } from '../lib/jour'
import { estLaSuite } from '../lib/suite'
import { BarreEcrire } from './BarreEcrire'
import { LigneMessage } from './LigneMessage'
import { ListeMentions } from './ListeMentions'
import styles from './Registre.module.css'

const CANAL = 'campement'
const CANAUX = [CANAL]

export function TchatDuCamp({ mention }: { mention: Mention | null }) {
  const { messages, erreur, ecrire, aimer, aimeEnCours, echecEnvoi, modifier, retirer } =
    useRegistre(CANAUX)
  const coller = useColleEnBas()
  const champ = useRef<HTMLInputElement>(null)
  const [texte, setTexte] = useState('')
  const [curseur, setCurseur] = useState(0)
  const mentions = useMentions(texte, curseur)
  const placer = (apres: { texte: string; curseur: number }) => {
    // Comme au Registre : le texte d'abord, puis le curseur après « @Nom ».
    flushSync(() => {
      setTexte(apres.texte)
      setCurseur(apres.curseur)
    })
    champ.current?.setSelectionRange(apres.curseur, apres.curseur)
  }

  // Un portrait touché dans la bande : sa mention s'ajoute au message.
  const [mentionVue, setMentionVue] = useState(mention)
  if (mention !== mentionVue) {
    setMentionVue(mention)
    if (mention) {
      const apres = mentions.ajouter(mention)
      setTexte(apres.texte)
      setCurseur(apres.curseur)
    }
  }

  const fil = messages ?? []
  return (
    <div className={styles.registre}>
      {erreur && <p className={styles.alerte}>Le tchat n’a pas pu être lu.</p>}
      <ol ref={coller} className={styles.messages} aria-label="Le tchat du feu">
        {fil.map((m, i) => {
          const nouveauJour = autreJour(fil[i - 1]?.quand, m.quand)
          return (
            <Fragment key={m.id}>
              {nouveauJour && (
                <li role="separator" aria-label={jourDe(m.quand)} className={styles.jour}>
                  {jourDe(m.quand)}
                </li>
              )}
              <LigneMessage
                message={m}
                suite={!nouveauJour && estLaSuite(fil[i - 1], m)}
                prefixe={null}
                aimeEnCours={aimeEnCours?.id === m.id ? aimeEnCours.aime : undefined}
                onAimer={aimer}
                onModifier={modifier}
                onRetirer={retirer}
              />
            </Fragment>
          )
        })}
      </ol>

      <BarreEcrire
        invite="Parler au coin du feu"
        maximum={500}
        onEnvoyer={(t) =>
          ecrire(CANAL, t, mentions.mentionsDe(t)).then(() => {
            mentions.oublier()
          })
        }
        saisie={{
          texte,
          champ,
          changer: (t, c) => {
            setTexte(t)
            setCurseur(c)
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
      {echecEnvoi && (
        <p role="alert" className={styles.alerte}>
          Le message n’est pas parti. Réessaie dans un instant.
        </p>
      )}
    </div>
  )
}
