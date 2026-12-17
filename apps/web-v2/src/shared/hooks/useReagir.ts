/**
 * QUOI     — le geste d'une réaction (maquette « Une émotion partout », 17/12) : un toucher applaudit,
 *            ou retire ma réaction ; un appui long (un clic droit sur PC) ouvre les émotions.
 * POURQUOI — le même geste sur un récit, un haut fait, un mot, un message. La palette se pose
 *            au-dessus du bouton : on garde sa place à l'écran au moment de l'ouvrir.
 * ATTENTION — le toucher qui suit un appui long ne compte pas : la palette ouverte, il est ignoré.
 */
import { useRef, useState } from 'react'
import { useAppuiLong } from '@/shared/hooks/useAppuiLong'
import type { CleReaction } from '@/shared/lib/emotions'

export function useReagir(
  mienne: CleReaction | null,
  onChoisir: (cle: CleReaction | null) => void,
) {
  const bouton = useRef<HTMLButtonElement>(null)
  const [ancre, setAncre] = useState<DOMRect | null>(null)
  const appui = useAppuiLong(() => {
    setAncre(bouton.current?.getBoundingClientRect() ?? null)
  })
  return {
    bouton: {
      ref: bouton,
      ...appui,
      onClick: () => {
        if (ancre === null) onChoisir(mienne ? null : 'applaudir')
      },
    },
    ancre,
    choisir: onChoisir,
    fermer: () => {
      setAncre(null)
    },
  }
}
