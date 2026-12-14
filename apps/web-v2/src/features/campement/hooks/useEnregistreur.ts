/**
 * QUOI     — enregistrer sa voix pour un récit : commencer, arrêter, recommencer. Deux minutes au plus.
 * POURQUOI — `MediaRecorder` du navigateur fait tout ; Safari enregistre en mp4, les autres en webm,
 *            on garde le format qu'il choisit (`blob.type`).
 */
import { useEffect, useRef, useState } from 'react'

const DUREE_MAX = 120_000

export function useEnregistreur() {
  const enregistreur = useRef<MediaRecorder | null>(null)
  const [voix, setVoix] = useState<Blob | null>(null)
  const [enCours, setEnCours] = useState(false)
  const [refus, setRefus] = useState(false)

  // `stop()` lève une erreur sur un enregistreur déjà arrêté (le délai de deux minutes, la sortie).
  const arreter = () => {
    if (enregistreur.current?.state === 'recording') enregistreur.current.stop()
  }

  const commencer = async () => {
    setRefus(false)
    try {
      const flux = await navigator.mediaDevices.getUserMedia({ audio: true })
      const r = new MediaRecorder(flux)
      const morceaux: Blob[] = []
      r.ondataavailable = (e) => morceaux.push(e.data)
      r.onstop = () => {
        flux.getTracks().forEach((t) => {
          t.stop()
        })
        setVoix(new Blob(morceaux, { type: r.mimeType }))
        setEnCours(false)
      }
      r.start()
      enregistreur.current = r
      setVoix(null)
      setEnCours(true)
      setTimeout(arreter, DUREE_MAX)
    } catch {
      setRefus(true)
    }
  }

  // Quitter la page coupe le micro.
  useEffect(() => arreter, [])

  return {
    voix,
    enCours,
    refus,
    commencer: () => void commencer(),
    arreter,
  }
}
