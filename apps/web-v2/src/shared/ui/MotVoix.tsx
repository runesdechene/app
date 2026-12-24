/**
 * QUOI     — un mot du camp en vocal (maquette « Réagir à un mot ») : un rond lecture, la courbe
 *            du son qui s'allume à mesure qu'on l'écoute, et sa durée (le temps écoulé pendant
 *            l'écoute).
 * POURQUOI — dans la bulle d'une personne (sur le parchemin : `clair`), et en petit au-dessus de sa
 *            tête (`court`).
 *            L'élément `<audio>` du navigateur joue ; la courbe et la durée viennent du fichier
 *            décodé (`useOnde`), la durée de `<audio>` en secours.
 */
import { useRef, useState } from 'react'
import { BARRES, useOnde } from '@/shared/hooks/useOnde'
import { minutes } from '@/shared/lib/onde'
import styles from './MotVoix.module.css'

// Tant que le son n'est pas décodé (ou si le navigateur ne sait pas le décoder), une courbe calme.
const EN_ATTENDANT = Array.from({ length: BARRES }, () => 0.5)

export function MotVoix({
  src,
  nom,
  clair,
  court,
}: {
  src: string
  nom: string
  clair?: boolean
  court?: boolean // au-dessus d'une tête : le rond et la durée, sans la courbe
}) {
  const audio = useRef<HTMLAudioElement>(null)
  const onde = useOnde(src)
  const [enLecture, setEnLecture] = useState(false)
  const [temps, setTemps] = useState(0)
  const [dureeAudio, setDureeAudio] = useState(0)
  const duree = onde?.duree ?? dureeAudio
  const avance = duree > 0 ? temps / duree : 0
  const barres = onde?.pics ?? EN_ATTENDANT

  return (
    <span
      className={styles.motVoix}
      data-clair={clair || undefined}
      data-court={court || undefined}
    >
      <audio
        ref={audio}
        src={src}
        preload="metadata"
        onLoadedMetadata={(e) => {
          // Un webm de Chrome annonce `Infinity` : la durée viendra alors du décodage.
          if (Number.isFinite(e.currentTarget.duration)) setDureeAudio(e.currentTarget.duration)
        }}
        onTimeUpdate={(e) => {
          setTemps(e.currentTarget.currentTime)
        }}
        onPlay={() => {
          setEnLecture(true)
        }}
        onPause={() => {
          setEnLecture(false)
        }}
        onEnded={() => {
          setEnLecture(false)
          setTemps(0)
        }}
      />
      <button
        type="button"
        className={styles.lire}
        data-en-lecture={enLecture || undefined}
        aria-label={`${enLecture ? 'Arrêter' : 'Écouter'} le vocal de ${nom}`}
        onClick={() => {
          const a = audio.current
          if (!a) return
          if (a.paused) void a.play()
          else a.pause()
        }}
      />
      <span className={styles.courbe} aria-hidden>
        {barres.map((h, i) => (
          <span
            key={i}
            className={styles.barre}
            data-ecoute={i / barres.length < avance || undefined}
            style={{ '--mesure': String(Math.max(h, 0.3)) }}
          />
        ))}
      </span>
      {duree > 0 && <span className={styles.duree}>{minutes(temps > 0 ? temps : duree)}</span>}
    </span>
  )
}
