/**
 * QUOI     — un geste en icône, dans un carré au contour fin : supprimer, dupliquer.
 * POURQUOI — le même geste revient sur plusieurs écrans (l'éditeur, la liste des lettres) : un seul bouton, au lieu d'un mot gris
 *            ou d'une icône recopiée. Le nom reste lu par les lecteurs d'écran ; l'infobulle dit le geste en entier.
 */
import styles from './BoutonIcone.module.css'

// Dessins de 16 px au trait : une icône par geste.
const DESSINS = {
  poubelle: 'M2.5 4.5h11M6 4.5V3a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v1.5M4 4.5l.6 8a1 1 0 0 0 1 .9h4.8a1 1 0 0 0 1-.9l.6-8M6.8 7v3.5M9.2 7v3.5',
  dupliquer: 'M5.5 5.5h7v7h-7zM3.5 10.5v-7h7',
} as const

export function BoutonIcone({ icone, libelle, infobulle, disabled, onClick }: {
  icone: keyof typeof DESSINS
  libelle: string
  infobulle?: string
  disabled?: boolean
  onClick: () => void
}) {
  return (
    <button type="button" className={styles.bouton} aria-label={libelle} title={infobulle ?? libelle} disabled={disabled} onClick={onClick}>
      <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d={DESSINS[icone]} />
      </svg>
    </button>
  )
}
