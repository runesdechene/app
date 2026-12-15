/**
 * QUOI     — un récit texte qui se lit page par page (piste A, maquette du 15/12) : un trait de
 *            braise par page en haut, qui raconte, puis la page en grand sur le parchemin. Toucher à
 *            droite ou glisser vers la gauche tourne la page ;
 *            l'inverse revient. Lu jusqu'au bout, la dernière page pâlit sous
 *            le titre, qui n'arrive qu'à la fin (le récit pose sa légende par-dessus).
 * POURQUOI — un récit fait jusqu'à 2 000 signes : sur un seul écran il débordait sous l'en-tête et
 *            sous le titre (Uriel, 15/12). Une page à la fois, la suivante à un toucher.
 */
import { Avatar } from '@/shared/ui/Avatar'
import { useBalayer } from '../hooks/useBalayer'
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
  const balayer = useBalayer({
    gauche: () => {
      if (!fini) onTourner(page + 1)
    },
    droite: () => {
      if (page > 0) onTourner(page - 1)
    },
  })
  return (
    <div
      className={styles.pages}
      data-fini={fini || undefined}
      onTouchStart={balayer.onTouchStart}
      onTouchEnd={(e) => {
        // Le geste tourne la page : il ne remonte pas jusqu'au fil, qui ouvrirait le tchat.
        if (!fini) e.stopPropagation()
        balayer.onTouchEnd(e)
      }}
    >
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
          {page === 0 && <p className={styles.indice}>Glisse pour tourner la page</p>}
        </>
      )}
    </div>
  )
}
