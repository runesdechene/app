/**
 * QUOI     — la neige qui tombe sur le décor du camp, au thème « hiver » (Uriel, 21/12).
 * POURQUOI — en CSS seul : quarante flocons, chacun sa place, sa taille et son rythme, tirés de son rang
 *            (pas de hasard : le même flocon reste le même d'un rendu à l'autre).
 */
import styles from './Neige.module.css'

const FLOCONS = Array.from({ length: 40 }, (_, i) => ({
  gauche: (i * 37) % 100,
  taille: 2 + (i % 4),
  duree: 7 + ((i * 13) % 9),
  retard: -((i * 7) % 16),
}))

export function Neige() {
  return (
    <div className={styles.neige} aria-hidden="true">
      {FLOCONS.map((f, i) => (
        <i
          key={i}
          style={{
            '--gauche': `${String(f.gauche)}%`,
            '--taille': `${String(f.taille)}px`,
            '--duree': `${String(f.duree)}s`,
            '--retard': `${String(f.retard)}s`,
          }}
        />
      ))}
    </div>
  )
}
