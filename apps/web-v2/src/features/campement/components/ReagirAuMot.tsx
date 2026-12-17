/**
 * QUOI     — la feuille d'un mot du coin du feu (maquette « Répondre à un mot », 17/12) : le mot en
 *            grand, ce que le camp en a dit, une émotion d'un toucher, puis une réponse écrite :
 *            « Au Registre » (canal du Campement, elle cite le mot) ou « En murmure » (à lui seul).
 * POURQUOI — Uriel, 17/12 : on ne parle pas du même mot à deux endroits. L'émotion reste sur le mot,
 *            la parole va au Registre, où le camp discute et où elle reste après les 24 h du mot.
 * ATTENTION — l'émotion part au toucher (la retoucher la retire) et la feuille reste ouverte ; la
 *            réponse au Registre envoyée, la feuille se ferme et le Registre s'ouvre (`onAuRegistre`).
 *            Sur son propre mot, la feuille ne montre que les réactions.
 */
import { useState } from 'react'
import envoyer from '@/assets/ui/envoyer.svg'
import { Avatar } from '@/shared/ui/Avatar'
import { Feuille } from '@/shared/ui/Feuille'
import { Segments } from '@/shared/ui/Segments'
import type { AuFeu } from '../api/lireCamp'
import { useGestesDuCamp } from '../hooks/useCamp'
import { EMOTIONS, emotionDe } from '../lib/emotions'
import { MotVoix } from './MotVoix'
import styles from './ReagirAuMot.module.css'

type Ou = 'registre' | 'murmure'

export function ReagirAuMot({
  au,
  aMoi,
  onFermer,
  onAuRegistre,
}: {
  au: AuFeu
  aMoi: boolean
  onFermer: () => void
  onAuRegistre: () => void
}) {
  const [ou, setOu] = useState<Ou>('registre')
  return (
    <Feuille titre={`Le mot de ${au.nom}`} onFermer={onFermer}>
      <div className={styles.feuille}>
        <p className={styles.qui}>
          <Avatar url={au.avatar} nom={au.nom} taille="petit" />
          {au.nom}
        </p>
        {au.motVoix ? (
          <MotVoix src={au.motVoix} nom={au.nom} clair />
        ) : (
          <p className={styles.grandMot}>{au.mot}</p>
        )}
        {au.reactions.length > 0 && (
          <ul className={styles.dits}>
            {au.reactions.map((r) => (
              <li key={r.qui} className={styles.dit}>
                <Avatar url={r.avatar} nom={r.nom} taille="mini" />
                <span>
                  <strong>{r.nom}</strong> {emotionDe(r.emotion)?.emoji} {r.note}
                </span>
              </li>
            ))}
          </ul>
        )}
        {!aMoi && (
          <>
            <Emotions au={au} />
            <Segments
              libelle="Répondre"
              options={[
                { id: 'registre', libelle: 'Au Registre' },
                { id: 'murmure', libelle: 'En murmure' },
              ]}
              valeur={ou}
              onChange={setOu}
            />
            {ou === 'registre' ? (
              <AuRegistre au={au} onEnvoye={onAuRegistre} />
            ) : (
              <EnMurmure au={au} />
            )}
          </>
        )}
      </div>
    </Feuille>
  )
}

// Une émotion d'un toucher, sur le mot ; la retoucher la retire.
function Emotions({ au }: { au: AuFeu }) {
  const { reagir } = useGestesDuCamp()
  const [emotion, setEmotion] = useState(au.reactions.find((r) => r.moi)?.emotion ?? null)
  return (
    <>
      <div className={styles.emotions}>
        {EMOTIONS.map((e) => (
          <button
            key={e.cle}
            type="button"
            className={styles.emotion}
            aria-label={e.nom}
            aria-pressed={emotion === e.cle}
            onClick={() => {
              const suivante = emotion === e.cle ? null : e.cle
              setEmotion(suivante)
              reagir.mutate({ auteur: au.id, emotion: suivante, note: '' })
            }}
          >
            {e.emoji}
          </button>
        ))}
      </div>
      {reagir.isError && (
        <p role="alert" className={styles.etat}>
          La réaction n’est pas partie. Réessaie dans un instant.
        </p>
      )}
    </>
  )
}

function AuRegistre({ au, onEnvoye }: { au: AuFeu; onEnvoye: () => void }) {
  const { auRegistre } = useGestesDuCamp()
  const [texte, setTexte] = useState('')
  return (
    <>
      <Barre
        invite="Répondre devant le camp"
        maximum={500}
        texte={texte}
        onChange={setTexte}
        onEnvoyer={() => {
          auRegistre.mutate({ auteur: au.id, texte }, { onSuccess: onEnvoye })
        }}
      />
      {auRegistre.isError && (
        <p role="alert" className={styles.etat}>
          La réponse n’est pas partie. Réessaie dans un instant.
        </p>
      )}
    </>
  )
}

function EnMurmure({ au }: { au: AuFeu }) {
  const { repondre } = useGestesDuCamp()
  const [texte, setTexte] = useState('')
  return (
    <>
      <Barre
        invite={`Rien qu’à ${au.nom}`}
        maximum={1000}
        texte={texte}
        onChange={setTexte}
        onEnvoyer={() => {
          repondre.mutate(
            { auteur: au.id, texte },
            {
              onSuccess: () => {
                setTexte('')
              },
            },
          )
        }}
      />
      {repondre.isSuccess && <p className={styles.etat}>Parti chez {au.nom}, dans vos Murmures.</p>}
      {repondre.isError && (
        <p role="alert" className={styles.etat}>
          Le murmure n’est pas parti. Réessaie dans un instant.
        </p>
      )}
    </>
  )
}

// Le champ et son bouton rond, comme la barre des Murmures.
function Barre({
  invite,
  maximum,
  texte,
  onChange,
  onEnvoyer,
}: {
  invite: string
  maximum: number
  texte: string
  onChange: (texte: string) => void
  onEnvoyer: () => void
}) {
  const envoyable = texte.trim() !== ''
  return (
    <form
      className={styles.barre}
      onSubmit={(e) => {
        e.preventDefault()
        if (envoyable) onEnvoyer()
      }}
    >
      <input
        className={styles.champ}
        aria-label={invite}
        placeholder={`${invite}…`}
        maxLength={maximum}
        value={texte}
        onChange={(e) => {
          onChange(e.target.value)
        }}
      />
      <button type="submit" className={styles.envoyer} aria-label="Envoyer" disabled={!envoyable}>
        <img src={envoyer} alt="" width={16} height={16} />
      </button>
    </form>
  )
}
