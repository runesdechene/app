/**
 * QUOI     — la feuille d'une quête, dans la bulle du tableau : sa photo, son titre, qui la propose,
 *            sa description, et le même geste que dans la liste (« Écrire à … » ou « Modifier ma quête »).
 *            La quête de la marque s'écrit à qui l'a posée (maquette « Quete-ouverte », 20/12).
 */
import croix from '@/assets/ui/croix.svg'
import { aLaTaille } from '@/shared/lib/image'
import type { Quete } from '../api/quetes'
import { signature } from '../lib/quetes'
import { Visage } from './Visage'
import styles from './Tableau.module.css'

export function FeuilleDeQuete({
  quete: q,
  onRetour,
  onAgir,
}: {
  quete: Quete
  onRetour: () => void
  onAgir: () => void
}) {
  return (
    <article className={styles.feuille} data-photo={q.photo ? true : undefined}>
      <Retour onRetour={onRetour} />
      {q.photo && <img className={styles.paysage} src={aLaTaille(q.photo, 720)} alt="" />}
      <h2 className={styles.titreQuete} data-seul={q.photo ? undefined : true}>
        {q.titre}
      </h2>
      <div className={styles.qui}>
        <Visage quete={q} />
        <span>{signature(q)}</span>
      </div>
      {q.description && <p className={styles.description}>{q.description}</p>}
      <button type="button" className={styles.lancer} onClick={onAgir}>
        {q.mienne ? 'Modifier ma quête' : `Écrire à ${q.auteur.nom}`}
      </button>
    </article>
  )
}

export function Retour({ onRetour }: { onRetour: () => void }) {
  return (
    <button
      type="button"
      className={styles.retour}
      aria-label="Retour au tableau"
      onClick={onRetour}
    >
      <i className={styles.picto} style={{ '--icone': `url("${croix}")` }} />
    </button>
  )
}
