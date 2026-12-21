/**
 * QUOI     — la petite bulle du râtelier (maquette « Ratelier », 20/12) : la promesse d'une boutique
 *            réservée aux Porteurs, rien d'autre tant qu'elle n'existe pas.
 * ATTENTION — posée dans la racine des feuilles : le voile couvre toute l'appli, comme sur la maquette.
 */
import { useContext, useEffect } from 'react'
import { createPortal } from 'react-dom'
import { RacineDesFeuilles } from '@/shared/ui/racineDesFeuilles'
import styles from './Ratelier.module.css'

export function Ratelier({ onFermer }: { onFermer: () => void }) {
  const racine = useContext(RacineDesFeuilles)
  useEffect(() => {
    const surTouche = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onFermer()
    }
    document.addEventListener('keydown', surTouche)
    return () => {
      document.removeEventListener('keydown', surTouche)
    }
  }, [onFermer])
  const bulle = (
    <>
      <div className={styles.voile} onClick={onFermer} />
      <section className={styles.bulle} role="dialog" aria-label="Le râtelier">
        <b className={styles.titre}>Quelque chose se trame par ici</b>
        <p className={styles.phrase}>Bientôt, une boutique réservée aux Porteurs</p>
      </section>
    </>
  )
  return racine ? createPortal(bulle, racine) : bulle
}
