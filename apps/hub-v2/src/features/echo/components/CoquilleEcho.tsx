/**
 * QUOI     — le cadre d'Écho, le module e-mail : un menu à lui, un écran, et « Retour au Hub ».
 * POURQUOI — Écho ne prend pas la DA du Hub (tokens.css) : il doit pouvoir s'installer sur un autre projet.
 */
import '@fontsource/instrument-sans/400.css'
import '@fontsource/instrument-sans/500.css'
import '@fontsource/instrument-sans/600.css'
import '@fontsource/bricolage-grotesque/600.css'
import '@fontsource/bricolage-grotesque/700.css'
import '../tokens.css'
import { useState } from 'react'
import { Link, Outlet, useLocation } from 'react-router'
import { useReponses } from '../hooks/useReponses'
import { estALire } from '../lib/reponses'
import styles from './CoquilleEcho.module.css'

// Un dessin de 16 px par entrée ; `prefixes` : les adresses où l'entrée reste allumée (écrire une lettre est « Lettres »).
const LIENS = [
  { libelle: 'Ce qui t’attend', chemin: '/echo', prefixes: [], dessin: 'M2 2h5v5H2zM9 2h5v5H9zM2 9h5v5H2zM9 9h5v5H9z' },
  { libelle: 'Lettres', chemin: '/echo/lettres', prefixes: ['/echo/lettres', '/echo/ecrire', '/echo/nouvelle'], dessin: 'M2 4h12v8H2zM2 4l6 5 6-5' },
  { libelle: 'Réponses', chemin: '/echo/reponses', prefixes: ['/echo/reponses'], dessin: 'M2 9l1.6-5.2A1 1 0 0 1 4.5 3h7a1 1 0 0 1 .9.8L14 9v3a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1zM2 9h3.5l.8 1.5h3.4L10.5 9H14' },
  { libelle: 'Messages automatiques', chemin: '/echo/automatiques', prefixes: ['/echo/automatiques'], dessin: 'M9 1.5L3.5 9H8l-1 5.5L12.5 7H8z' },
  { libelle: 'Listes', chemin: '/echo/listes', prefixes: ['/echo/listes'], dessin: 'M5.5 7a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM1.5 13c0-2.2 1.8-4 4-4s4 1.8 4 4M11 7a1.7 1.7 0 1 0 0-3.4M12 9.2c1.4.4 2.5 1.7 2.5 3.8' },
  { libelle: 'Qui sont-ils ?', chemin: '/echo/qui-sont-ils', prefixes: ['/echo/qui-sont-ils'], dessin: 'M7 12A5 5 0 1 0 7 2a5 5 0 0 0 0 10zM11 11l3 3' },
  { libelle: 'Signature', chemin: '/echo/signature', prefixes: ['/echo/signature'], dessin: 'M2 13c2-1 3-5 4-8 1 3 1 6 3 6 1.5 0 2-2 3-4M10 13h4' },
]

type Theme = 'clair' | 'sombre'
const CLE_DU_THEME = 'echo-theme'

/** Le thème choisi la dernière fois, sinon celui de l'appareil. Le stockage peut manquer (navigation privée) : on ne s'y fie pas. */
function themeDeDepart(): Theme {
  try {
    const choisi = localStorage.getItem(CLE_DU_THEME)
    if (choisi === 'clair' || choisi === 'sombre') return choisi
  } catch { /* pas de stockage : le thème de l'appareil */ }
  return matchMedia('(prefers-color-scheme: dark)').matches ? 'sombre' : 'clair'
}

export function CoquilleEcho() {
  const { pathname } = useLocation()
  const [theme, setTheme] = useState<Theme>(themeDeDepart)
  const choisir = (t: Theme) => {
    setTheme(t)
    try { localStorage.setItem(CLE_DU_THEME, t) } catch { /* le choix ne se retiendra pas */ }
  }
  const { data } = useReponses()
  const aLire = data?.filter(estALire).length ?? 0

  return (
    <div className={['echo', styles.coquille].join(' ')} data-theme={theme === 'sombre' ? 'dark' : 'light'}>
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
          {LIENS.map((l) => {
            const actif = l.chemin === '/echo' ? pathname === '/echo' : l.prefixes.some((p) => pathname.startsWith(p))
            return (
              <Link key={l.chemin} to={l.chemin} className={styles.lien} aria-current={actif ? 'page' : undefined}>
                <svg className={styles.icone} viewBox="0 0 16 16" aria-hidden="true"><path d={l.dessin} /></svg>
                {l.libelle}
                {l.chemin === '/echo' && aLire > 0 && <span className={styles.nombre} aria-label={`${String(aLire)} à lire`}>{aLire}</span>}
              </Link>
            )
          })}
        </div>
        <div className={styles.theme} role="group" aria-label="Thème">
          <button type="button" aria-pressed={theme === 'clair'} onClick={() => { choisir('clair') }}>Clair</button>
          <button type="button" aria-pressed={theme === 'sombre'} onClick={() => { choisir('sombre') }}>Sombre</button>
        </div>
      </nav>
      <main className={styles.contenu}>
        <Outlet />
      </main>
    </div>
  )
}
