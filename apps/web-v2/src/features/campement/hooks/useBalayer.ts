/**
 * QUOI     — balayer du doigt une zone : `faire` quand le geste part dans le `sens` voulu.
 * POURQUOI — ouvrir le tchat du feu en glissant vers la gauche, le fermer vers la droite.
 * ATTENTION — un geste qui commence dans ce qui défile déjà en travers (les photos d'un récit, les
 *            sondages) lui appartient : il ne compte pas.
 */
import { useRef, type TouchEvent } from 'react'
import { balayage } from '../lib/balayage'

export function useBalayer(sens: 'gauche' | 'droite', faire: () => void) {
  const depart = useRef<{ x: number; y: number } | null>(null)
  return {
    onTouchStart: (e: TouchEvent) => {
      const t = e.touches[0]
      const libre = e.target instanceof Element && !defileEnTravers(e.target, e.currentTarget)
      depart.current = t && libre ? { x: t.clientX, y: t.clientY } : null
    },
    onTouchEnd: (e: TouchEvent) => {
      const t = e.changedTouches[0]
      const d = depart.current
      depart.current = null
      if (t && d && balayage(t.clientX - d.x, t.clientY - d.y) === sens) faire()
    },
  }
}

function defileEnTravers(de: Element, jusqua: Element) {
  for (let n: Element | null = de; n && n !== jusqua; n = n.parentElement) {
    const defile = ['auto', 'scroll'].includes(getComputedStyle(n).overflowX)
    if (defile && n.scrollWidth > n.clientWidth) return true
  }
  return false
}
