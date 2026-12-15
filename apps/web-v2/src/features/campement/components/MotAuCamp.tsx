/**
 * QUOI     — ma place au coin du feu (maquette du camp, 14/12) : un mot, en texte ou en vocal,
 *            qui dure 24 h ou jusqu'au suivant ; le mien posé, je peux le retirer.
 * POURQUOI — un mot par personne, comme une story : on dit ce qu'on fait, ce qu'on lit, sans
 *            écrire un récit. Le vocal part dès qu'on arrête d'enregistrer (« touche pour envoyer »).
 */
import { useEffect, useState } from 'react'
import murmure from '@/assets/ui/murmure.svg'
import { Avatar } from '@/shared/ui/Avatar'
import type { AuFeu, Camp } from '../api/lireCamp'
import { useGestesDuCamp } from '../hooks/useCamp'
import { useEnregistreur } from '../hooks/useEnregistreur'
import styles from './Camp.module.css'

type MonMot = Extract<Camp, { bientot: false }>['monMot']

// `moi` : ma ligne du coin du feu (lire le camp m'y fait passer), pour mon portrait.
export function MotAuCamp({ monMot, moi }: { monMot: MonMot; moi: AuFeu | undefined }) {
  const { poser, retirer } = useGestesDuCamp()
  const micro = useEnregistreur()
  const [texte, setTexte] = useState('')

  // L'enregistrement arrêté, le vocal part tout seul.
  const { mutate } = poser
  useEffect(() => {
    if (micro.voix) mutate({ texte: '', voix: micro.voix })
  }, [micro.voix, mutate])

  const envoyer = () => {
    poser.mutate(
      { texte, voix: null },
      {
        onSuccess: () => {
          setTexte('')
        },
      },
    )
  }

  return (
    <div className={styles.monMot}>
      <Avatar url={moi?.avatar ?? null} nom={moi?.nom ?? 'Moi'} taille="petit" />
      {monMot && !micro.enCours ? (
        <>
          <p className={styles.monTexte}>{monMot.texte ?? 'Ton vocal est au camp · 24 h'}</p>
          <button type="button" className={styles.lienClair} onClick={retirer}>
            Retirer
          </button>
        </>
      ) : (
        <form
          className={styles.ecrire}
          onSubmit={(e) => {
            e.preventDefault()
            if (texte.trim()) envoyer()
          }}
        >
          <label className={styles.cache} htmlFor="mot-au-camp">
            Ton mot au camp
          </label>
          <input
            id="mot-au-camp"
            className={styles.champ}
            value={texte}
            maxLength={140}
            disabled={micro.enCours || poser.isPending}
            placeholder={
              micro.enCours
                ? 'Enregistrement… touche pour envoyer'
                : micro.refus
                  ? 'Micro refusé : écris plutôt'
                  : 'Ton mot au camp · 24 h'
            }
            onChange={(e) => {
              setTexte(e.target.value)
            }}
          />
        </form>
      )}
      <button
        type="button"
        className={styles.micro}
        aria-pressed={micro.enCours}
        aria-label={micro.enCours ? 'Envoyer le vocal' : 'Enregistrer un vocal'}
        disabled={poser.isPending}
        onClick={micro.enCours ? micro.arreter : micro.commencer}
        style={{ '--icone': `url("${murmure}")` }}
      />
    </div>
  )
}
