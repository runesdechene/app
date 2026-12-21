/**
 * QUOI     — le sélecteur de mode, en haut de la barre latérale (PC seulement) : Campement et Carte,
 *            deux segments empilés, le Campement en premier (Uriel, 02/12 puis 21/12).
 * POURQUOI — sur PC, le fond de page est le camp ou la carte : seuls ces deux segments en changent ;
 *            le Codex, les Messages, le Profil s'ouvrent dans le tiroir par-dessus (`useEcransVisibles`).
 */
import campementIcone from '@/assets/ui/onglet-campement.svg'
import carteIcone from '@/assets/ui/onglet-carte.svg'
import { useNavigate } from 'react-router'
import styles from './SelecteurDeMode.module.css'

export function SelecteurDeMode({ campement }: { campement: boolean }) {
  const navigate = useNavigate()
  return (
    <div className={styles.selecteur} role="group" aria-label="Mode">
      <button
        type="button"
        className={styles.mode}
        aria-pressed={campement}
        onClick={() => void navigate('/campement')}
      >
        <span className={styles.icone} style={{ '--icone': `url("${campementIcone}")` }} />
        Campement
      </button>
      <button
        type="button"
        className={styles.mode}
        aria-pressed={!campement}
        onClick={() => void navigate('/carte')}
      >
        <span className={styles.icone} style={{ '--icone': `url("${carteIcone}")` }} />
        Carte
      </button>
    </div>
  )
}
