/**
 * QUOI     — le sapin des vœux (thème « hiver », Uriel, 21/12) : une bulle de parchemin dont la pointe
 *            descend vers le sapin de Noël. Les vœux de l'année, le mien en tête ; un champ pour
 *            accrocher le mien. Un par personne et par Noël : pour le réécrire, on le décroche.
 *            On réagit au vœu d'un autre, la pastille dans la signature (Uriel, 24/12).
 *            L'équipe peut décrocher celui de n'importe qui.
 * POURQUOI — la bulle du tableau de quêtes, déjà validée : même fond, mêmes lignes, même bouton.
 * ATTENTION — posée dans la racine des feuilles : le voile couvre toute l'appli, comme le tableau.
 */
import { useContext, useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import croix from '@/assets/ui/croix.svg'
import { useMoi } from '@/shared/hooks/useMoi'
import type { CleReaction } from '@/shared/lib/emotions'
import { Avatar } from '@/shared/ui/Avatar'
import { PastilleEmotions } from '@/shared/ui/Emotions'
import { RacineDesFeuilles } from '@/shared/ui/racineDesFeuilles'
import { useGestesDuSapin, useVoeux } from '../hooks/useVoeux'
import tableau from './Tableau.module.css'
import styles from './Sapin.module.css'

const LONGUEUR = 140 // la limite de la base (migration 659)

export function Sapin({ onFermer }: { onFermer: () => void }) {
  const voeux = useVoeux()
  const { accrocher, decrocher, reagir } = useGestesDuSapin()
  const racine = useContext(RacineDesFeuilles)
  const equipe = useMoi()?.admin === true // l'équipe peut décrocher n'importe quel vœu (la base revérifie)
  const mien = voeux?.find((v) => v.mien) ?? null
  const [texte, setTexte] = useState('')

  useEffect(() => {
    const surTouche = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onFermer()
    }
    document.addEventListener('keydown', surTouche)
    return () => {
      document.removeEventListener('keydown', surTouche)
    }
  }, [onFermer])

  const bulle = (
    <>
      <div className={tableau.voile} onClick={onFermer} />
      <section
        className={[tableau.bulle, styles.sapin].join(' ')}
        role="dialog"
        aria-label="Le sapin des vœux"
      >
        <div className={tableau.defile}>
          <header className={tableau.entete}>
            <h2 className={tableau.titre}>Le Sapin des Vœux</h2>
            <p className={tableau.sousTitre}>Un vœu chacun, que tout le camp lira</p>
          </header>
          {voeux?.length === 0 && <p className={styles.vide}>Le sapin attend son premier vœu.</p>}
          <ul className={tableau.liste}>
            {voeux?.map((v) => (
              <li key={v.id} className={tableau.ligne} data-mienne={v.mien || undefined}>
                <span className={tableau.visage}>
                  <Avatar url={v.auteur.avatar} nom={v.auteur.nom} taille="petit" />
                </span>
                <div className={tableau.texte}>
                  <b className={tableau.nom}>{v.texte}</b>
                  <span className={[tableau.signature, styles.signature].join(' ')}>
                    {v.mien ? 'Mon vœu' : v.auteur.nom}
                    <PastilleEmotions
                      emotions={v.emotions}
                      nom={`au vœu de ${v.auteur.nom}`}
                      {...(!v.mien && {
                        onChoisir: (emotion: CleReaction | null) => {
                          reagir.mutate({ id: v.id, emotion })
                        },
                      })}
                    />
                  </span>
                </div>
                {(v.mien || equipe) && (
                  <button
                    type="button"
                    className={styles.decrocher}
                    aria-label={
                      v.mien ? 'Décrocher mon vœu' : `Décrocher le vœu de ${v.auteur.nom}`
                    }
                    disabled={decrocher.isPending}
                    onClick={() => {
                      decrocher.mutate(v.id)
                    }}
                  >
                    <i className={tableau.picto} style={{ '--icone': `url("${croix}")` }} />
                  </button>
                )}
              </li>
            ))}
          </ul>
          {/* Un vœu par Noël : pour le réécrire, on décroche le sien. */}
          {voeux && !mien && (
            <form
              className={styles.accrocher}
              onSubmit={(e) => {
                e.preventDefault()
                accrocher.mutate(texte.trim(), {
                  onSuccess: () => {
                    setTexte('')
                  },
                })
              }}
            >
              <textarea
                className={tableau.saisie}
                value={texte}
                maxLength={LONGUEUR}
                rows={2}
                aria-label="Mon vœu"
                placeholder="Mon vœu pour Noël"
                onChange={(e) => {
                  setTexte(e.target.value)
                }}
              />
              <button
                type="submit"
                className={tableau.lancer}
                disabled={texte.trim() === '' || accrocher.isPending}
              >
                Accrocher mon vœu
              </button>
            </form>
          )}
        </div>
      </section>
    </>
  )
  return racine ? createPortal(bulle, racine) : bulle
}
