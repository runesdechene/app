/**
 * QUOI     — un fil long qui s'affiche par la fin : les 50 dernières lignes d'abord, 50 de plus
 *            chaque fois qu'on remonte près du haut.
 * POURQUOI — le Registre lit ses 200 derniers messages d'un coup (26 ms en base), mais les poser
 *            tous mettait deux secondes à l'écran d'un téléphone (Uriel, 17/12).
 * ATTENTION — les lignes ajoutées au-dessus repoussent le contenu : on les pose tout de suite
 *            (`flushSync`) et on rend au défilement la hauteur gagnée, pour que la ligne lue ne
 *            bouge pas (`overflow-anchor: none` sur la liste, sinon Chrome le ferait aussi, deux fois).
 */
import { useState, type UIEvent } from 'react'
import { flushSync } from 'react-dom'

const PAR_PAGE = 50
const HAUT_PX = 300 // assez tôt pour que les suivantes soient là avant d'arriver en haut

export function useEnRemontant(total: number) {
  const [montrees, setMontrees] = useState(PAR_PAGE)
  const debut = Math.max(0, total - montrees)

  const onScroll = (e: UIEvent<HTMLElement>) => {
    const liste = e.currentTarget
    if (debut === 0 || liste.scrollTop > HAUT_PX) return
    const avant = liste.scrollHeight
    flushSync(() => {
      setMontrees((n) => n + PAR_PAGE)
    })
    liste.scrollTop += liste.scrollHeight - avant
  }

  return { debut, onScroll }
}
