/**
 * QUOI     — la feuille d'un mot du coin du feu (maquette « Réagir à un mot », 15/12) : le mot en
 *            grand, ce que le camp en a dit, puis deux gestes. « Devant le camp » : une émotion et,
 *            si on veut, un petit mot, que tout le camp voit. « En murmure » : une réponse à lui
 *            seul, qui cite son mot.
 * POURQUOI — Uriel, 15/12 : un camp se vit à plusieurs. Sur son propre mot, la feuille ne montre
 *            que les réactions.
 * ATTENTION — l'émotion part au toucher (la retoucher la retire), la feuille reste ouverte pour un
 *            petit mot ; le mot envoyé, elle se ferme. Une réaction n'envoie aucun murmure (mig 624) :
 *            ce qui est devant le camp reste devant le camp.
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

type Geste = 'camp' | 'murmure'

export function ReagirAuMot({
  au,
  aMoi,
  onFermer,
}: {
  au: AuFeu
  aMoi: boolean
  onFermer: () => void
}) {
  const [geste, setGeste] = useState<Geste>('camp')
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
            <Segments
              libelle="Réagir"
              options={[
                { id: 'camp', libelle: 'Devant le camp' },
                { id: 'murmure', libelle: 'En murmure' },
              ]}
              valeur={geste}
              onChange={setGeste}
            />
            {geste === 'camp' ? <DevantLeCamp au={au} onPose={onFermer} /> : <EnMurmure au={au} />}
          </>
        )}
      </div>
    </Feuille>
  )
}

function DevantLeCamp({ au, onPose }: { au: AuFeu; onPose: () => void }) {
  const { reagir } = useGestesDuCamp()
  const mienne = au.reactions.find((r) => r.moi)
  const [emotion, setEmotion] = useState(mienne?.emotion ?? null)
  const [note, setNote] = useState(mienne?.note ?? '')
  const poser = (e: string | null, n: string) => {
    setEmotion(e)
    reagir.mutate({ auteur: au.id, emotion: e, note: n })
  }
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
              poser(emotion === e.cle ? null : e.cle, note)
            }}
          >
            {e.emoji}
          </button>
        ))}
      </div>
      <Barre
        invite={emotion ? 'Un mot avec ton émotion' : 'Choisis d’abord une émotion'}
        maximum={80}
        texte={note}
        onChange={setNote}
        envoiPossible={emotion !== null}
        onEnvoyer={() => {
          setEmotion(emotion)
          reagir.mutate({ auteur: au.id, emotion, note }, { onSuccess: onPose })
        }}
      />
      {reagir.isError && (
        <p role="alert" className={styles.etat}>
          La réaction n’est pas partie. Réessaie dans un instant.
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
        invite={`Répondre à ${au.nom}`}
        maximum={1000}
        texte={texte}
        onChange={setTexte}
        envoiPossible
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
  envoiPossible,
  onEnvoyer,
}: {
  invite: string
  maximum: number
  texte: string
  onChange: (texte: string) => void
  envoiPossible: boolean
  onEnvoyer: () => void
}) {
  const envoyable = envoiPossible && texte.trim() !== ''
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
        disabled={!envoiPossible}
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
