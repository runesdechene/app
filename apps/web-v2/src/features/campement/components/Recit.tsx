/**
 * QUOI     — un récit en plein écran (maquette du fil, 14/12) : son fond (les photos, la voix, ou
 *            le texte sur parchemin), puis en bas qui, ce que ça lui fait, le titre, ce que ça lui
 *            évoque, et son sondage s'il en pose un ; à droite la chope, et pour son auteur « Retirer ».
 * POURQUOI — le double toucher lève sa chope, comme on trinque ; la chope trinque à l'écran.
 */
import { useState } from 'react'
import coupe from '@/assets/ui/coupe.svg'
import corbeille from '@/assets/ui/corbeille.svg'
import { Avatar } from '@/shared/ui/Avatar'
import { Button } from '@/shared/ui/Button'
import { Question } from '@/shared/ui/Question'
import { aLaTaille } from '@/shared/lib/image'
import { ilYA } from '@/shared/lib/ilYA'
import type { Recit as LeRecit } from '../api/lireCampement'
import { emotionDe } from '../lib/emotions'
import { Sondage } from './Sondage'
import { Voix } from './Voix'
import styles from './Recit.module.css'

function format(r: LeRecit) {
  if (r.photos.length > 1) return `${String(r.photos.length)} photos`
  if (r.photos.length === 1) return 'Photo'
  if (r.voix) return 'Voix'
  return 'Texte'
}

export function Recit({
  recit: r,
  onLever,
  onVoter,
  onRetirer,
}: {
  recit: LeRecit
  onLever: () => void
  onVoter: (choix: number) => void
  onRetirer: () => void
}) {
  const [trinque, setTrinque] = useState(0)
  const [retirer, setRetirer] = useState(false)
  const emotion = emotionDe(r.emotion)
  const lever = () => {
    if (r.moi) return
    onLever()
    setTrinque((n) => n + 1)
  }

  return (
    <article className={styles.recit} onDoubleClick={lever}>
      {r.photos.length > 0 ? (
        <div className={styles.photos}>
          {r.photos.map((p) => (
            <img key={p} src={aLaTaille(p, 400)} alt="" className={styles.photo} />
          ))}
        </div>
      ) : r.voix ? (
        <Voix src={r.voix} />
      ) : (
        <div className={styles.parchemin}>
          <p className={styles.texte}>{r.texte}</p>
        </div>
      )}
      <div className={styles.voile} />

      <div className={styles.gestes}>
        <button
          type="button"
          className={styles.geste}
          onClick={lever}
          disabled={r.moi}
          aria-label="Lever sa chope pour féliciter"
        >
          <span
            className={[styles.rond, r.leve && styles.leve].filter(Boolean).join(' ')}
            style={{ '--icone': `url("${coupe}")` }}
          />
          {r.chopes}
        </button>
        {r.moi && (
          <button
            type="button"
            className={styles.geste}
            onClick={() => {
              setRetirer(true)
            }}
            aria-label="Retirer mon récit"
          >
            <span className={styles.rond} style={{ '--icone': `url("${corbeille}")` }} />
          </button>
        )}
      </div>

      <div className={styles.legende}>
        <p className={styles.qui}>
          <Avatar url={r.auteur.avatar} nom={r.auteur.nom} taille="petit" />
          <span>
            <strong>{r.auteur.nom}</strong>
            {emotion && (
              <span className={styles.emotion}> · {`${emotion.emoji} ${emotion.nom}`}</span>
            )}
          </span>
        </p>
        <h2 className={styles.titre}>{r.titre}</h2>
        {r.evocation && <p className={styles.evocation}>{r.evocation}</p>}
        {r.sondage && <Sondage sondage={r.sondage} onVoter={onVoter} />}
        <p className={styles.meta}>
          {format(r)} · {ilYA(r.quand)}
        </p>
      </div>

      {trinque > 0 && (
        <span
          key={trinque}
          className={styles.trinque}
          style={{ '--icone': `url("${coupe}")` }}
          aria-hidden
        />
      )}

      {retirer && (
        <Question
          titre="Retirer ton récit ?"
          explication="Il quitte le camp et n’apparaîtra plus dans Tous les récits."
          onFermer={() => {
            setRetirer(false)
          }}
        >
          <Button onClick={onRetirer}>Retirer</Button>
          <Button
            kind="discret"
            onClick={() => {
              setRetirer(false)
            }}
          >
            Garder
          </Button>
        </Question>
      )}
    </article>
  )
}
