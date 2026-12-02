/**
 * QUOI     — la gélule « Activité » sous la recherche de la carte, et la feuille « Activité de la
 *            carte » qu'elle ouvre par-dessus la carte (maquette validée par Uriel, 02/12).
 * POURQUOI — l'ancien Accueil vit ici : la carte reste plein écran avec ses contrôles, et ce qui
 *            s'y passe (lieux ajoutés, près de toi, fil, Grands Explorateurs) est à un toucher.
 *            Même gélule de verre que les Actifs, posée juste après eux.
 */
import { useState } from 'react'
import nouveaute from '@/assets/ui/nouveaute.svg'
import { Feuille } from '@/shared/ui/Feuille'
import { ActiviteDeLaCarte } from './ActiviteDeLaCarte'
import styles from './GeluleActivite.module.css'

export function GeluleActivite() {
  const [ouverte, setOuverte] = useState(false)
  return (
    <>
      <button
        type="button"
        className={styles.gelule}
        onClick={() => {
          setOuverte(true)
        }}
      >
        <img className={styles.icone} src={nouveaute} alt="" />
        Activité
      </button>
      {ouverte && (
        <Feuille
          titre="Activité de la carte"
          onFermer={() => {
            setOuverte(false)
          }}
        >
          <h2 className={styles.titre}>Activité de la carte</h2>
          <div className={styles.corps}>
            <ActiviteDeLaCarte />
          </div>
        </Feuille>
      )}
    </>
  )
}
