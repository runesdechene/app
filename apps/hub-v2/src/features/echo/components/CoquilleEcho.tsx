/**
 * QUOI     — le cadre d'Écho, le module e-mail : un menu à lui, un écran, et « Retour au Hub ».
 * POURQUOI — Écho ne prend pas la DA du Hub (tokens.css) : il doit pouvoir s'installer sur un autre projet.
 */
import '@fontsource/inter/400.css'
import '@fontsource/inter/500.css'
import '@fontsource/inter/600.css'
import '../tokens.css'
import { Link, NavLink, Outlet } from 'react-router'
import styles from './CoquilleEcho.module.css'

// Un seul dessin par entrée, 16 px : une grille (l'aperçu), une enveloppe (les lettres).
const LIENS = [
  { libelle: 'Aperçu', chemin: '/echo', dessin: 'M2 2h5v5H2zM9 2h5v5H9zM2 9h5v5H2zM9 9h5v5H9z' },
  { libelle: 'Lettres', chemin: '/echo/lettres', dessin: 'M2 4h12v8H2zM2 4l6 5 6-5' },
]

export function CoquilleEcho() {
  return (
    <div className={['echo', styles.coquille].join(' ')}>
      <nav className={styles.menu} aria-label="Écho">
        <Link to="/" className={styles.retour}>
          <svg className={styles.icone} viewBox="0 0 16 16" aria-hidden="true"><path d="M10 3L5 8l5 5" /></svg>
          Retour au Hub
        </Link>
        <div className={styles.projet}>
          <span className={styles.sigle} aria-hidden="true">R</span>
          Runes de Chêne
        </div>
        <div className={styles.liens}>
          {LIENS.map((l) => (
            <NavLink key={l.chemin} to={l.chemin} end className={styles.lien ?? ''}>
              <svg className={styles.icone} viewBox="0 0 16 16" aria-hidden="true"><path d={l.dessin} /></svg>
              {l.libelle}
            </NavLink>
          ))}
        </div>
      </nav>
      <main className={styles.contenu}>
        <Outlet />
      </main>
    </div>
  )
}
