/**
 * QUOI     — le Campement sur ordinateur (maquette PC, 14/12) : le camp à la place de la carte ; un
 *            récit touché s'ouvre en grand à sa place, au format du téléphone, ses voisins à
 *            portée de flèche, et « Retour au camp ».
 * POURQUOI — sur grand écran, le fil plein écran n'a pas de sens : on arrive au camp, on lit le
 *            récit qu'on choisit. Le récit ouvert est une adresse (?recit=<id>), comme au
 *            téléphone : le retour du navigateur ramène au camp.
 */
import { useSearchParams } from 'react-router'
import chevron from '@/assets/ui/chevron.svg'
import retour from '@/assets/ui/fleche-retour-claire.svg'
import type { Recit as LeRecit } from '../api/lireCampement'
import { Camp } from './Camp'
import { EnTete } from './EnTete'
import { Recit } from './Recit'
import styles from './CampSurPC.module.css'

export function CampSurPC({ recits }: { recits: LeRecit[] }) {
  const [adresse, setAdresse] = useSearchParams()
  const rang = recits.findIndex((r) => r.id === adresse.get('recit'))
  const ouvert = recits[rang]
  const ouvrir = (r: number, remplacer = false) => {
    const choisi = recits[r]
    if (choisi) setAdresse({ recit: choisi.id }, { replace: remplacer })
  }

  if (!ouvert) {
    return (
      <Camp
        recits={recits}
        entete={<EnTete className={styles.entete} partager="Partager une découverte" />}
        onRevoir={ouvrir}
      />
    )
  }
  return (
    <section className={styles.scene} aria-label={`Le récit de ${ouvert.auteur.nom}`}>
      <button
        type="button"
        className={styles.retour}
        onClick={() => {
          setAdresse({}, { replace: true }) // le retour arrière ne rouvre pas le récit fermé
        }}
      >
        <span className={styles.icone} style={{ '--icone': `url("${retour}")` }} />
        Retour au camp
      </button>
      {/* D'un récit à son voisin, l'adresse est remplacée : le retour ramène au camp. */}
      <button
        type="button"
        className={styles.fleche}
        data-sens="avant"
        disabled={rang === 0}
        aria-label="Récit précédent"
        style={{ '--icone': `url("${chevron}")` }}
        onClick={() => {
          ouvrir(rang - 1, true)
        }}
      />
      <div className={styles.story}>
        <Recit key={ouvert.id} recit={ouvert} />
      </div>
      <button
        type="button"
        className={styles.fleche}
        disabled={rang === recits.length - 1}
        aria-label="Récit suivant"
        style={{ '--icone': `url("${chevron}")` }}
        onClick={() => {
          ouvrir(rang + 1, true)
        }}
      />
      <p className={styles.position}>
        {rang + 1} / {recits.length}
      </p>
    </section>
  )
}
