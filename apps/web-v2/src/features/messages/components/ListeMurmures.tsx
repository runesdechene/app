/**
 * QUOI     — la liste des Murmures, comme une messagerie : un correspondant par rangée (portrait,
 *            nom, moment, dernière phrase) et, sur ce qui n'est pas lu, la pastille rouge et son nombre.
 * POURQUOI — Uriel, 17/12 : l'ancienne liste (beaucoup d'air, noms en IM Fell, sceau) « ça va
 *            plus » ; on la veut comme les bulles, une vraie messagerie. Une rangée ouvre la
 *            conversation, dans Messages ou au camp.
 */
import { Link } from 'react-router'
import { Avatar } from '@/shared/ui/Avatar'
import { Pastille } from '@/shared/ui/Pastille'
import { useFils } from '../hooks/useMurmures'
import { moment } from '../lib/moment'
import styles from './Murmures.module.css'

// Au camp, la liste s'ouvre dans le tchat du feu : son en-tête porte déjà le titre, et une ligne
// ouvre la conversation au même endroit (`lien`).
export function ListeMurmures({
  lien = (id) => `/messages/murmures/${id}`,
  titre = true,
}: {
  lien?: (id: string) => string
  titre?: boolean
}) {
  const { fils, erreur } = useFils()
  return (
    <div className={styles.liste}>
      {titre && (
        <>
          <h2 className={styles.titre}>Les murmures</h2>
          <p className={styles.sousTitre}>Ce qu’on se dit à voix basse.</p>
        </>
      )}
      {erreur && <p className={styles.alerte}>Les murmures n’ont pas pu être lus.</p>}
      {fils && fils.length === 0 && (
        <p className={styles.vide}>
          Pas encore de murmure. Depuis le profil d’un Explorateur, « Envoyer un murmure ».
        </p>
      )}
      <ul className={styles.fils}>
        {fils?.map((f) => (
          <li key={f.avec.id}>
            <Link
              className={styles.fil}
              to={lien(f.avec.id)}
              data-non-lu={f.nonLus > 0 || undefined}
            >
              <Avatar url={f.avec.avatar} nom={f.avec.nom} taille="moyen" />
              <span className={styles.nom}>{f.avec.nom}</span>
              <span className={styles.quand}>{moment(f.dernier.quand)}</span>
              <span className={styles.dernier}>
                {f.dernier.deMoi && 'Toi : '}
                {f.dernier.texte ?? 'Message retiré'}
              </span>
              <span className={styles.nonLus}>
                <Pastille count={f.nonLus} />
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}
