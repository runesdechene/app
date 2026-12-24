/**
 * QUOI     — la feuille des réactions d'un lieu : qui a réagi, avec son visage et son émotion.
 * POURQUOI — elle s'ouvre depuis la rangée des visages, sous les crédits. Depuis le 24/12, une
 *            réaction par compte (mig 675) : plus de nombre de cœurs à montrer.
 */
import { Avatar } from '@/shared/ui/Avatar'
import { Signe } from '@/shared/ui/Emotions'
import { Feuille } from '@/shared/ui/Feuille'
import styles from '@/shared/ui/FeuilleDesCoeurs.module.css'
import { useCoeurs } from '../hooks/useCoeurs'

export function FeuilleCoeurs({ id, onFermer }: { id: string; onFermer: () => void }) {
  const { coeurs } = useCoeurs(id)
  return (
    <Feuille titre="Les réactions" onFermer={onFermer}>
      <h2 className={styles.titre}>Les réactions · {coeurs?.personnes.length ?? '…'}</h2>
      <ul className={styles.gens}>
        {coeurs?.personnes.map((p) => (
          <li key={p.id} className={styles.personne}>
            <Avatar url={p.avatar} nom={p.nom} taille="petit" />
            <span className={styles.nomPersonne}>{p.nom}</span>
            <Signe cle={p.emotion} />
          </li>
        ))}
      </ul>
    </Feuille>
  )
}
