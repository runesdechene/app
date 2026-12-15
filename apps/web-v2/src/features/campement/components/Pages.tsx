/**
 * QUOI     — un récit texte qui se lit page par page (piste A, maquette du 15/12) : un trait de
 *            braise par page en haut, qui raconte, puis la page en grand sur le parchemin. Le récit tourne
 *            les pages (toucher, glisser, minuteur : `duree`). Lu jusqu'au bout, la dernière page pâlit sous
 *            la légende du récit (Uriel, 16/12 : le titre est aussi en haut, près de qui raconte).
 * POURQUOI — un récit fait jusqu'à 2 000 signes : sur un seul écran il débordait sous l'en-tête et
 *            sous le titre (Uriel, 15/12). Une page à la fois, la suivante à un toucher.
 */
import { Avatar } from '@/shared/ui/Avatar'
import styles from './Pages.module.css'

export function Pages({
  pages,
  page,
  auteur,
  titre,
  duree,
}: {
  pages: string[]
  page: number
  duree: number | null // la page se lit seule : son trait se remplit pendant ce temps (ms)
  auteur: { nom: string; avatar: string | null; emotion: string | null }
  titre: string
}) {
  const fini = page >= pages.length
  const affichee = Math.min(page, pages.length - 1)
  return (
    <div className={styles.pages} data-fini={fini || undefined}>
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
      {!fini && (
        <p className={styles.qui}>
          <Avatar url={auteur.avatar} nom={auteur.nom} taille="petit" />
          <span>
            <strong>{auteur.nom}</strong>
            {auteur.emotion && ` · ${auteur.emotion}`}
            <span className={styles.titre}>{titre}</span>
          </span>
        </p>
      )}
      <div className={styles.page}>
        <p key={affichee} className={styles.texte}>
          {pages[affichee]}
        </p>
        {!fini && (
          <p className={styles.numero}>
            {affichee + 1} / {pages.length}
          </p>
        )}
      </div>
      {!fini && page === 0 && <p className={styles.indice}>Touche ou glisse pour avancer</p>}
    </div>
  )
}
