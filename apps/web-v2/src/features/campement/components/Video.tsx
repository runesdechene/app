/**
 * QUOI     — le fond d'un récit filmé : la vidéo en plein écran, sans le son, qui joue quand le
 *            récit est à l'écran ; un toucher lui rend le son.
 * POURQUOI — dans un fil, seule la vidéo regardée tourne (le navigateur dit laquelle est visible,
 *            `IntersectionObserver`) : les autres ne mangent ni batterie ni données.
 */
import { useEffect, useRef, useState } from 'react'
import styles from './Recit.module.css'

export function Video({ src }: { src: string }) {
  const video = useRef<HTMLVideoElement>(null)
  const [muette, setMuette] = useState(true)

  useEffect(() => {
    const v = video.current
    if (!v) return
    const observe = new IntersectionObserver(
      ([vue]) => {
        if (vue?.isIntersecting) void v.play().catch(() => undefined)
        else v.pause()
      },
      { threshold: 0.6 },
    )
    observe.observe(v)
    return () => {
      observe.disconnect()
    }
  }, [])

  return (
    <video
      ref={video}
      className={styles.photo}
      src={src}
      muted={muette}
      loop
      playsInline
      preload="metadata"
      aria-label={muette ? 'Rendre le son' : 'Couper le son'}
      onClick={() => {
        setMuette((m) => !m)
      }}
    />
  )
}
