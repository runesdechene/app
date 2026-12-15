/**
 * QUOI     — un récit texte qui se lit page par page (piste A, maquette du 15/12) : un trait de
 *            braise par page en haut, qui raconte, puis la page en grand sur le parchemin. Toucher à
 *            droite tourne la page, à gauche revient. Lu jusqu'au bout, la dernière page pâlit sous
 *            le titre, qui n'arrive qu'à la fin (le récit pose sa légende par-dessus).
 * POURQUOI — un récit fait jusqu'à 2 000 signes : sur un seul écran il débordait sous l'en-tête et
 *            sous le titre (Uriel, 15/12). Une page à la fois, la suivante à un toucher.
 */
import { Avatar } from '@/shared/ui/Avatar'
import styles from './Pages.module.css'

export function Pages({
  pages,
  page,
  auteur,
  onTourner,
}: {
  pages: string[]
  page: number
  auteur: { nom: string; avatar: string | null; emotion: string | null }
  onTourner: (page: number) => void
}) {
  const fini = page >= pages.length
  const affichee = Math.min(page, pages.length - 1)
  return (
    <div className={styles.pages} data-fini={fini || undefined}>
      <div className={styles.traits} aria-hidden>
        {pages.map((p, i) => (
          <span key={p} className={styles.trait} data-lu={i <= page || undefined} />
        ))}
      </div>
      {!fini && (
        <p className={styles.qui}>
          <Avatar url={auteur.avatar} nom={auteur.nom} taille="petit" />
          <span>
            <strong>{auteur.nom}</strong>
            {auteur.emotion && ` · ${auteur.emotion}`}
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
      {!fini && (
        <>
          <button
            type="button"
            className={styles.avant}
            aria-label="Page précédente"
            disabled={page === 0}
            onClick={() => {
              onTourner(page - 1)
            }}
          />
          <button
            type="button"
            className={styles.apres}
            aria-label={page === pages.length - 1 ? 'Finir le récit' : 'Page suivante'}
            onClick={() => {
              onTourner(page + 1)
            }}
          />
          {page === 0 && <p className={styles.indice}>Touche à droite pour tourner la page</p>}
        </>
      )}
    </div>
  )
}
