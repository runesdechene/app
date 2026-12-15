/**
 * QUOI     — un mot du camp en vocal : l'élément `<audio>` du navigateur, sous un bouton lecture.
 * POURQUOI — au coin du feu (sur la nuit) et dans la feuille du mot (sur le parchemin : `clair`).
 */
import { useRef, useState } from 'react'
import lecture from '@/assets/ui/lecture.svg'
import pause from '@/assets/ui/pause.svg'
import styles from './Camp.module.css'

export function MotVoix({ src, nom, clair }: { src: string; nom: string; clair?: boolean }) {
  const audio = useRef<HTMLAudioElement>(null)
  const [enLecture, setEnLecture] = useState(false)
  return (
    <span className={styles.motVoix} data-clair={clair || undefined}>
      <audio
        ref={audio}
        src={src}
        preload="none"
        onPlay={() => {
          setEnLecture(true)
        }}
        onPause={() => {
          setEnLecture(false)
        }}
        onEnded={() => {
          setEnLecture(false)
        }}
      />
      <button
        type="button"
        className={styles.lire}
        aria-label={`${enLecture ? 'Arrêter' : 'Écouter'} le vocal de ${nom}`}
        style={{ '--icone': `url("${enLecture ? pause : lecture}")` }}
        onClick={() => {
          if (enLecture) audio.current?.pause()
          else void audio.current?.play()
        }}
      />
      vocal
    </span>
  )
}
