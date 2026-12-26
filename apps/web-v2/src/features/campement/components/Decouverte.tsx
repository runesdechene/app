/**
 * QUOI     — la feuille du « + » de la barre : « Partager une découverte »,
 *            deux portes en photo, Un lieu et Un récit (maquette du 20/12).
 * POURQUOI — le camp devient l'accueil : on partage de partout, un lieu comme un récit. « Un lieu »
 *            mène à la feuille « Ajouter sur la carte », qui garde les pins et le brouillon ; « Un
 *            récit » à « Créer un récit ». La feuille cède sa place (l'adresse est remplacée) : le
 *            retour ramène à l'onglet.
 *            La base ne prend un récit que d'un Porteur : sans Fragment, la porte porte un cadenas
 *            et ne s'ouvre pas (Uriel, 26/12).
 */
import { useNavigate } from 'react-router'
import cadenas from '@/assets/ui/cadenas.svg'
import carte from '@/assets/ui/entree-carte.webp'
import campement from '@/assets/ui/entree-campement.webp'
import { Feuille } from '@/shared/ui/Feuille'
import { useCampement } from '../hooks/useCampement'
import styles from './Decouverte.module.css'

export function Decouverte({ onFermer }: { onFermer: () => void }) {
  const navigate = useNavigate()
  const fermee = useCampement().campement?.porteur === false
  const remplacerPar = (segment: string) => {
    void navigate(`../${segment}`, { relative: 'path', replace: true })
  }
  return (
    <Feuille titre="Partager une découverte" onFermer={onFermer}>
      <h2 className={styles.titre}>Partager une découverte</h2>
      <button
        type="button"
        className={styles.porte}
        style={{ '--photo': `url("${carte}")`, '--cadrage': '50% 42%' }}
        onClick={() => {
          remplacerPar('ajouter')
        }}
      >
        <b className={styles.nom}>Un lieu</b>
        <span className={styles.texte}>Sur la carte, pour tous</span>
      </button>
      <button
        type="button"
        className={styles.porte}
        style={{ '--photo': `url("${campement}")`, '--cadrage': '50% 22%' }}
        disabled={fermee}
        onClick={() => {
          remplacerPar('partager')
        }}
      >
        <b className={styles.nom}>Un récit</b>
        {fermee ? (
          <span className={styles.texte}>
            <i className={styles.cadenas} style={{ '--icone': `url("${cadenas}")` }} />
            Réservé aux Porteurs d’un Fragment
          </span>
        ) : (
          <span className={styles.texte}>Texte, photo, vidéo, voix ou énigme</span>
        )}
      </button>
    </Feuille>
  )
}
