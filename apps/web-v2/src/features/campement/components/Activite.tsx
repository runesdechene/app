/**
 * QUOI     — « L'activité » (maquette du 21/12) : une ligne de gélules, les petits faits des deux
 *            derniers jours (« Reini a réussi 3 énigmes · 12 min »), sans avatar. Toucher une gélule
 *            ouvre la bulle de la personne : « Voir son profil », « @Mentionner », « Murmurer ».
 * POURQUOI — entre les nouvelles et « Autour du feu », le camp montre qu'on y fait des choses.
 */
import { useGlisser } from '@/shared/hooks/useGlisser'
import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import ajouter from '@/assets/ui/ajouter.svg'
import carte from '@/assets/ui/carte-pliee.svg'
import visite from '@/assets/ui/chemin-visite.svg'
import drapeau from '@/assets/ui/drapeau.svg'
import profil from '@/assets/ui/menu-profil.svg'
import enigme from '@/assets/ui/menu-enigmes.svg'
import murmure from '@/assets/ui/murmure.svg'
import registre from '@/assets/ui/onglet-messages.svg'
import plume from '@/assets/ui/plume.svg'
import { useMoi } from '@/shared/hooks/useMoi'
import type { Activite as Fait } from '../api/lireCamp'
import { action, moment } from '../lib/activite'
import { placer, type Place } from '../lib/bulle'
import { Bulle, Choix } from './Bulle'
import { REGISTRE } from './TchatDuFeu'
import styles from './Activite.module.css'

const ICONE: Record<Fait['sorte'], string> = {
  visite,
  enigmes_reussies: enigme,
  enigmes_manquees: enigme,
  decouvertes: carte,
  ajout: ajouter,
  quete: drapeau,
  recit: plume,
}

export function Activite({ activite }: { activite: Fait[] }) {
  const [ouverte, setOuverte] = useState<{ qui: Fait['qui']; place: Place } | null>(null)
  const [, setAdresse] = useSearchParams()
  const navigate = useNavigate()
  const moi = useMoi()?.id
  const glisser = useGlisser()
  if (activite.length === 0) return null
  return (
    <section className={styles.activite} aria-label="L’activité">
      <ul ref={glisser} className={styles.liste}>
        {activite.map((a, i) => (
          <li key={a.fait} className={styles.element} style={{ '--rang': String(i) }}>
            <button
              type="button"
              className={styles.gelule}
              disabled={a.qui.id === moi}
              onClick={(e) => {
                setOuverte({ qui: a.qui, place: placer(e.currentTarget) })
              }}
            >
              <i className={styles.icone} style={{ '--icone': `url("${ICONE[a.sorte]}")` }} />
              <b className={styles.nom}>{a.qui.nom}</b> {action(a)}
              <small className={styles.quand}>{moment(a)}</small>
            </button>
          </li>
        ))}
      </ul>
      {ouverte && (
        <Bulle
          nom={ouverte.qui.nom}
          place={ouverte.place}
          onFermer={() => {
            setOuverte(null)
          }}
        >
          <Choix
            icone={profil}
            onClick={() => void navigate(`/campement/explorateur/${ouverte.qui.id}`)}
          >
            Voir son profil
          </Choix>
          <Choix
            icone={registre}
            onClick={() => {
              setOuverte(null)
              setAdresse({ tchat: REGISTRE, mention: ouverte.qui.id })
            }}
          >
            @Mentionner
          </Choix>
          <Choix
            icone={murmure}
            onClick={() => {
              setOuverte(null)
              setAdresse({ tchat: ouverte.qui.id })
            }}
          >
            Murmurer
          </Choix>
        </Bulle>
      )}
    </section>
  )
}
