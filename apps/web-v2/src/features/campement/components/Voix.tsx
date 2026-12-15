/**
 * QUOI     — le fond d'un récit à écouter : la nuit du camp, un grand bouton lecture, des ondes
 *            qui bougent pendant qu'il parle.
 * POURQUOI — l'élément `<audio>` du navigateur fait le travail ; ici seulement l'habit.
 */
import { useRef, useState } from 'react'
import lecture from '@/assets/ui/lecture.svg'
import pause from '@/assets/ui/pause.svg'
import styles from './Recit.module.css'

const ONDES = [40, 70, 30, 86, 54, 66, 36]

export function Voix({ src }: { src: string }) {
  const audio = useRef<HTMLAudioElement>(null)
  const [enLecture, setEnLecture] = useState(false)
  return (
    <div className={styles.nuit}>
      <audio
        ref={audio}
        src={src}
        preload="metadata"
        onPlay={() => {
          setEnLecture(true)
        }}
        onPause={() => {
          setEnLecture(false)
        }}
      />
      <span className={[styles.ondes, enLecture && styles.parle].filter(Boolean).join(' ')}>
        {ONDES.map((h, i) => (
          <span
            key={i}
            className={styles.onde}
            style={{ '--mesure': `${String(h)}px`, '--rang': String(i) }}
          />
        ))}
      </span>
      <button
        type="button"
        className={styles.ecouter}
        onClick={() => {
          const a = audio.current
          if (!a) return
          if (a.paused) void a.play()
          else a.pause()
        }}
        aria-label={enLecture ? 'Mettre en pause' : 'Écouter le récit'}
      >
        <img src={enLecture ? pause : lecture} alt="" width={54} height={54} />
      </button>
    </div>
  )
}
