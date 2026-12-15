/**
 * QUOI     — le sélecteur de mode, en haut de la barre latérale (PC seulement) : Carte et Campement,
 *            deux segments empilés (Uriel, 02/12).
 * POURQUOI — sur PC la carte est toujours là : pas d'écran d'accueil à choisir. Le Campement n'est
 *            pas encore ouvert : son segment est grisé, sans clic, et porte la gélule « Bientôt » —
 *            sauf pour l'équipe et ses testeurs, qui l'ouvrent dans le tiroir (Uriel, 15/12).
 *            Chaque segment a la hauteur de son contenu : le Campement, avec sa gélule, est le plus haut.
 */
import campementIcone from '@/assets/ui/onglet-campement.svg'
import carteIcone from '@/assets/ui/onglet-carte.svg'
import { useLocation, useNavigate } from 'react-router'
import { useMoi } from '@/shared/hooks/useMoi'
import { GeluleBientot } from '@/shared/ui/GeluleBientot'
import styles from './SelecteurDeMode.module.css'

export function SelecteurDeMode() {
  const ouvert = useMoi()?.essaiDuCamp === true
  const surLeCampement = useLocation().pathname.startsWith('/campement')
  const navigate = useNavigate()
  return (
    <div className={styles.selecteur} role="group" aria-label="Mode">
      <button
        type="button"
        className={styles.mode}
        aria-pressed={!surLeCampement}
        onClick={() => void navigate('/carte')}
      >
        <span className={styles.icone} style={{ '--icone': `url("${carteIcone}")` }} />
        Carte
      </button>
      <button
        type="button"
        className={styles.mode}
        disabled={!ouvert}
        aria-pressed={surLeCampement}
        onClick={() => void navigate('/campement')}
      >
        <span className={styles.icone} style={{ '--icone': `url("${campementIcone}")` }} />
        Campement
        {!ouvert && <GeluleBientot petite />}
      </button>
    </div>
  )
}
