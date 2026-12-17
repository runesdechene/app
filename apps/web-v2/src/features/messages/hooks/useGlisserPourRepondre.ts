/**
 * QUOI     — au doigt, glisser un message vers la gauche y répond (Uriel, 17/12) : le message suit le
 *            doigt, et lâché au-delà du seuil, la réponse s'ouvre.
 * ATTENTION — vers la gauche, comme Telegram : vers la droite, le Registre du camp se ferme (useBalayer).
 * POURQUOI — le geste des messageries. Un geste plutôt vertical, c'est qu'on fait défiler : il est
 *            laissé au navigateur (`touch-action: pan-y` sur la ligne). `null` : rien ne glisse.
 */
import { useRef, useState, type PointerEvent } from 'react'

const SEUIL_PX = 56
const DECIDE_PX = 8 // en deçà, on ne sait pas encore si le doigt glisse ou fait défiler

export function useGlisserPourRepondre(onRepondre: (() => void) | null) {
  const depart = useRef<{ x: number; y: number } | null>(null)
  const [decalage, setDecalage] = useState(0)
  const lacher = () => {
    depart.current = null
    setDecalage(0)
  }
  return {
    decalage,
    gestes: {
      onPointerDown: (e: PointerEvent) => {
        if (onRepondre && e.pointerType !== 'mouse') depart.current = { x: e.clientX, y: e.clientY }
      },
      onPointerMove: (e: PointerEvent) => {
        const d = depart.current
        if (!d) return
        const x = e.clientX - d.x
        const y = e.clientY - d.y
        if (Math.abs(y) > DECIDE_PX && Math.abs(y) > Math.abs(x)) lacher()
        else setDecalage(Math.max(0, Math.min(-x, SEUIL_PX * 1.3)))
      },
      onPointerUp: () => {
        if (decalage >= SEUIL_PX) onRepondre?.()
        lacher()
      },
      onPointerCancel: lacher,
    },
  }
}
