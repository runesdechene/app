/**
 * QUOI     — un récit texte qui se lit page par page (piste A, maquette du 15/12) : un trait de
 *            braise par page tout en haut, puis la page en grand sur le parchemin. Le récit tourne
 *            les pages (toucher, glisser, minuteur : `duree`) et pose sa légende en haut, sur chaque
 *            page (Uriel, 16/12 : pas de page finale, on sait toujours qui raconte et quoi).
 * POURQUOI — un récit fait jusqu'à 2 000 signes : sur un seul écran il débordait sous l'en-tête et
 *            sous le titre (Uriel, 15/12). Une page à la fois, la suivante à un toucher.
 */
import styles from './Pages.module.css'

export function Pages({
  pages,
  page,
  duree,
}: {
  pages: string[]
  page: number
  duree: number | null // la page se lit seule : son trait se remplit pendant ce temps (ms)
}) {
  return (
    <div className={styles.pages}>
      <div className={styles.traits} aria-hidden>
        {pages.map((p, i) => (
          <span
            key={p}
            className={styles.trait}
            data-lu={i < page || (i === page && duree === null) || undefined}
            data-encours={(i === page && duree !== null) || undefined}
            style={i === page && duree !== null ? { '--duree': `${String(duree)}ms` } : undefined}
          />
        ))}
      </div>
      {page === 0 && <p className={styles.indice}>Touche ou glisse pour avancer</p>}
      <div className={styles.page}>
        <p key={page} className={styles.texte}>
          {pages[page]}
        </p>
        <p className={styles.numero}>
          {page + 1} / {pages.length}
        </p>
      </div>
    </div>
  )
}
