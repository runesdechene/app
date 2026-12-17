/**
 * QUOI     — une conversation de Murmures, en bulles comme une messagerie (maquette du 17/12) : les
 *            siennes à gauche, les miennes à droite, serrées quand elles se suivent ; l'heure dans la
 *            bulle, le jour en petite pastille au milieu ; un « lu » à peine visible sous mon dernier
 *            murmure. Vide : « Rien n'a encore été dit. »
 *            Un murmure né d'un mot du camp le cite en haut de sa bulle (migration 622).
 * POURQUOI — Uriel, 17/12 : « ressembler à une vraie messagerie », les mêmes bulles que le Registre ;
 *            son portrait sous sa dernière bulle, comme WhatsApp, sans son nom. On écrit aussi vite
 *            qu'un chat, sans « en train d'écrire ». La barre est celle du Registre.
 *            Mon murmure s'ouvre d'un appui long (ou d'un clic droit) : le modifier dans ses 15
 *            minutes, le retirer — il disparaît aussi chez l'autre (11/10, migration 502).
 */
import { useState } from 'react'
import { Avatar } from '@/shared/ui/Avatar'
import type { Murmure, Personne } from '../api/lireMurmures'
import { useAppuiLong } from '@/shared/hooks/useAppuiLong'
import { useColleEnBas } from '../hooks/useColleEnBas'
import { useConversation } from '../hooks/useMurmures'
import { autreJour, heureDe, jourDe } from '../lib/jour'
import { encoreModifiable } from '../lib/retouche'
import { BarreEcrire } from './BarreEcrire'
import { FeuilleMessage } from './FeuilleMessage'
import styles from './Murmures.module.css'

export function Conversation({ avec }: { avec: string }) {
  const { murmures, correspondant, envoyer, echecEnvoi, modifier, retirer } = useConversation(avec)
  // Le dernier murmure en vue ; seul le fil défile, l'en-tête et la barre restent fixes.
  const { coller } = useColleEnBas()

  // Le « lu » se pose sous mon dernier murmure, s'il a été lu.
  const dernierDeMoi = murmures?.filter((m) => m.deMoi).at(-1)

  return (
    <div className={styles.conversation}>
      <div ref={coller} className={styles.murmures}>
        {murmures && murmures.length === 0 && (
          <div className={styles.silence}>
            <p className={styles.rien}>Rien n’a encore été dit.</p>
            <p className={styles.unMot}>Un mot suffit : un lieu, une idée, un bonjour.</p>
          </div>
        )}
        {murmures?.map((m, i) => {
          const avant = murmures[i - 1]
          const apres = murmures[i + 1]
          const nouveauJour = autreJour(avant?.quand, m.quand)
          return (
            <Ligne
              key={m.id}
              murmure={m}
              nouveauJour={nouveauJour}
              suite={!nouveauJour && avant?.deMoi === m.deMoi}
              fin={!apres || apres.deMoi !== m.deMoi || autreJour(m.quand, apres.quand)}
              avec={correspondant}
              lu={m === dernierDeMoi && m.luLe !== null}
              onModifier={(t) => modifier(m.id, t)}
              onRetirer={() => retirer(m.id)}
            />
          )
        })}
      </div>
      {echecEnvoi && (
        <p role="alert" className={styles.alerte}>
          Le murmure n’est pas parti. Réessaie dans un instant.
        </p>
      )}
      <BarreEcrire
        invite={`Murmurer à ${correspondant?.nom ?? '…'}`}
        maximum={1000}
        onEnvoyer={envoyer}
      />
    </div>
  )
}

function Ligne({
  murmure,
  nouveauJour,
  suite,
  fin,
  avec,
  lu,
  onModifier,
  onRetirer,
}: {
  murmure: Murmure
  nouveauJour: boolean
  suite: boolean // la suite d'une même personne : serrée
  fin: boolean // la dernière de son groupe : son portrait dessous
  avec: Personne | null | undefined
  lu: boolean
  onModifier: (texte: string) => Promise<void>
  onRetirer: () => Promise<void>
}) {
  const [actions, setActions] = useState(false)
  const texte = murmure.texte
  const appui = useAppuiLong(
    murmure.deMoi && texte !== null
      ? () => {
          setActions(true)
        }
      : null,
  )
  return (
    <>
      {nouveauJour && <p className={styles.jour}>{jourDe(murmure.quand)}</p>}
      <div
        className={styles.rangee}
        data-moi={murmure.deMoi || undefined}
        data-suite={suite || undefined}
      >
        {!murmure.deMoi &&
          (fin && avec ? (
            <Avatar url={avec.avatar} nom={avec.nom} taille="mini" />
          ) : (
            <span className={styles.place} aria-hidden="true" />
          ))}
        <div
          className={styles.bulle}
          data-moi={murmure.deMoi || undefined}
          data-suite={suite || undefined}
          {...appui}
        >
          {murmure.cite && (
            <span className={styles.cite}>
              <strong>{murmure.deMoi ? 'Son' : 'Ton'} mot au camp</strong>{' '}
              {murmure.cite.texte ?? 'Un vocal'}
            </span>
          )}
          <p className={styles.texte}>
            {texte === null ? <span className={styles.retire}>Message retiré</span> : texte}
            {murmure.modifie && texte !== null && (
              <span className={styles.modifie}> (modifié)</span>
            )}
            <time className={styles.heure} dateTime={murmure.quand}>
              {heureDe(murmure.quand)}
            </time>
          </p>
        </div>
      </div>
      {actions && texte !== null && (
        <FeuilleMessage
          texte={texte}
          modifiable={encoreModifiable(murmure.quand)}
          maximum={1000}
          onModifier={onModifier}
          onRetirer={onRetirer}
          onFermer={() => {
            setActions(false)
          }}
        />
      )}
      {lu && <p className={styles.lu}>lu</p>}
    </>
  )
}
