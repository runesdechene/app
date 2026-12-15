/**
 * QUOI     — faire une chose après `ms`, tant que l'étape `cle` ne change pas ; `null` : rien.
 * POURQUOI — les récits d'un conteur avancent seuls, comme une story (Uriel, 16/12) : une photo,
 *            une page, un récit. Changer d'étape (à la main ou par le minuteur) relance le compte.
 */
import { useEffect, useRef } from 'react'

export function useMinuteur(cle: string | null, ms: number, faire: () => void) {
  const action = useRef(faire)
  useEffect(() => {
    action.current = faire
  })
  useEffect(() => {
    if (cle === null) return
    const t = setTimeout(() => {
      action.current()
    }, ms)
    return () => {
      clearTimeout(t)
    }
  }, [cle, ms])
}
