/**
 * QUOI     — mon mot au coin du feu : au bout de ma ligne, un + qui se déplie en deux choix, la
 *            plume (écrire) et le micro (parler). Chacun ouvre sa feuille ; le mot dure 24 h ou
 *            jusqu'au suivant, et le mien posé, je peux le retirer.
 * POURQUOI — un mot par personne, comme une story : on dit ce qu'on fait, ce qu'on lit, sans
 *            écrire un récit. Deux icônes claires plutôt qu'un micro caché dans le champ
 *            (maquette du 17/12). Le vocal part dès qu'on arrête d'enregistrer.
 */
import { useCallback, useEffect, useState } from 'react'
import micro from '@/assets/ui/micro.svg'
import plume from '@/assets/ui/plume.svg'
import plus from '@/assets/ui/plus.svg'
import { Button } from '@/shared/ui/Button'
import { Feuille } from '@/shared/ui/Feuille'
import type { Camp } from '../api/lireCamp'
import { useGestesDuCamp } from '../hooks/useCamp'
import { useEnregistreur } from '../hooks/useEnregistreur'
import styles from './MotAuCamp.module.css'

type MonMot = Extract<Camp, { bientot: false }>['monMot']

export function MotAuCamp({ monMot }: { monMot: MonMot }) {
  const [deplie, setDeplie] = useState(false)
  const [feuille, setFeuille] = useState<'ecrire' | 'parler' | null>(null)
  // Stable : le vocal part dans un effet qui en dépend, il ne doit pas repartir à chaque rendu.
  const fermer = useCallback(() => {
    setFeuille(null)
  }, [])
  const ouvrir = (f: 'ecrire' | 'parler') => () => {
    setDeplie(false)
    setFeuille(f)
  }

  return (
    <div className={styles.choix}>
      {deplie && (
        <>
          <button
            type="button"
            className={styles.rond}
            aria-label="Écrire un mot"
            onClick={ouvrir('ecrire')}
            style={{ '--icone': `url("${plume}")` }}
          />
          <button
            type="button"
            className={styles.rond}
            aria-label="Enregistrer un vocal"
            onClick={ouvrir('parler')}
            style={{ '--icone': `url("${micro}")` }}
          />
        </>
      )}
      <button
        type="button"
        className={styles.plus}
        aria-expanded={deplie}
        aria-label={
          deplie ? 'Refermer' : monMot ? 'Changer ton mot au camp' : 'Poser un mot au camp'
        }
        onClick={() => {
          setDeplie(!deplie)
        }}
        style={{ '--icone': `url("${plus}")` }}
      />
      {feuille === 'ecrire' && (
        <Feuille titre="Ton mot au camp" onFermer={fermer}>
          <h2 className={styles.titre}>Ton mot au camp</h2>
          <Ecrire monMot={monMot} onFini={fermer} />
        </Feuille>
      )}
      {feuille === 'parler' && (
        <Feuille titre="Ton mot en vocal" onFermer={fermer}>
          <h2 className={styles.titre}>Ton mot en vocal</h2>
          <Parler monMot={monMot} onFini={fermer} />
        </Feuille>
      )}
    </div>
  )
}

function Ecrire({ monMot, onFini }: { monMot: MonMot; onFini: () => void }) {
  const { poser, retirer } = useGestesDuCamp()
  const [texte, setTexte] = useState(monMot?.texte ?? '')

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
      }}
    >
      <label className={styles.cache} htmlFor="mot-au-camp">
        Ton mot au camp
      </label>
      <textarea
        id="mot-au-camp"
        className={styles.champ}
        rows={3}
        value={texte}
        maxLength={140}
        placeholder="Ce que tu fais ce soir…"
        onChange={(e) => {
          setTexte(e.target.value)
        }}
      />
      <div className={styles.actions}>
        {monMot && (
          <Button
            kind="discret"
            onClick={() => {
              retirer()
              onFini()
            }}
          >
            Retirer
          </Button>
        )}
        <Button
          disabled={!texte.trim()}
          enCours={poser.isPending}
          onClick={() => {
            poser.mutate({ texte, voix: null }, { onSuccess: onFini })
          }}
        >
          Poser
        </Button>
      </div>
    </form>
  )
}

function Parler({ monMot, onFini }: { monMot: MonMot; onFini: () => void }) {
  const { poser, retirer } = useGestesDuCamp()
  const enregistreur = useEnregistreur()

  // L'enregistrement arrêté, le vocal part tout seul.
  const { mutate } = poser
  useEffect(() => {
    if (enregistreur.voix) mutate({ texte: '', voix: enregistreur.voix }, { onSuccess: onFini })
  }, [enregistreur.voix, mutate, onFini])

  const indice = enregistreur.enCours
    ? 'Ça enregistre… touche pour envoyer'
    : enregistreur.refus
      ? 'Micro refusé : écris plutôt'
      : poser.isPending
        ? 'Envoi…'
        : 'Touche pour parler'

  return (
    <div className={styles.parler}>
      <button
        type="button"
        className={styles.micro}
        aria-pressed={enregistreur.enCours}
        aria-label={enregistreur.enCours ? 'Envoyer le vocal' : 'Enregistrer un vocal'}
        disabled={poser.isPending}
        onClick={enregistreur.enCours ? enregistreur.arreter : enregistreur.commencer}
        style={{ '--icone': `url("${micro}")` }}
      />
      <p className={styles.indice}>{indice}</p>
      {monMot && !enregistreur.enCours && (
        <Button
          kind="discret"
          onClick={() => {
            retirer()
            onFini()
          }}
        >
          Retirer mon mot
        </Button>
      )}
    </div>
  )
}
