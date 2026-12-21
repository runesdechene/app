/**
 * QUOI     — une petite bulle posée sur un objet du décor (maquette « Ratelier », 20/12) : un titre,
 *            une phrase. Le râtelier y promet sa boutique ; sans Fragment, le tableau et le râtelier
 *            y disent qu'ils sont réservés aux Porteurs.
 * ATTENTION — posée dans la racine des feuilles : le voile couvre toute l'appli, comme sur la maquette.
 *            `objet` place la pointe au-dessus du tableau ou du râtelier.
 */
import { useContext, useEffect } from 'react'
import { createPortal } from 'react-dom'
import { RacineDesFeuilles } from '@/shared/ui/racineDesFeuilles'
import styles from './Annonce.module.css'

export function Annonce({
  objet,
  titre,
  phrase,
  onFermer,
}: {
  objet: 'tableau' | 'ratelier'
  titre: string
  phrase: string
  onFermer: () => void
}) {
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
      <section className={styles.bulle} data-objet={objet} role="dialog" aria-label={titre}>
        <b className={styles.titre}>{titre}</b>
        <p className={styles.phrase}>{phrase}</p>
      </section>
    </>
  )
  return racine ? createPortal(bulle, racine) : bulle
}
