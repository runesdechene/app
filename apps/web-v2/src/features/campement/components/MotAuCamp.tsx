/**
 * QUOI     — la feuille de mon mot au camp, ouverte depuis ma bulle du coin du feu : écrire un très
 *            court texte, ou enregistrer un vocal. Le mot dure 24 h ou jusqu'au suivant ; le mien
 *            posé, je peux le retirer. Il part aussi au Registre, où il reste (migration 676).
 * POURQUOI — un mot par personne, comme une story : on dit ce qu'on fait, sans écrire un récit. Le
 *            vocal part dès qu'on arrête d'enregistrer (maquette du 17/12).
 */
import { useEffect, useState } from 'react'
import micro from '@/assets/ui/micro.svg'
import { Button } from '@/shared/ui/Button'
import { Feuille } from '@/shared/ui/Feuille'
import type { Mot } from '../api/lireCamp'
import { useGestesDuMot } from '../hooks/useCamp'
import { useEnregistreur } from '../hooks/useEnregistreur'
import styles from './MotAuCamp.module.css'

export type Facon = 'ecrire' | 'parler'

export function MotAuCamp({
  facon,
  monMot,
  onFermer,
}: {
  facon: Facon
  monMot: Mot | null
  onFermer: () => void // stable : le vocal part dans un effet qui en dépend
}) {
  const titre = facon === 'ecrire' ? 'Ton mot au camp' : 'Ton mot en vocal'
  return (
    <Feuille titre={titre} onFermer={onFermer}>
      <h2 className={styles.titre}>{titre}</h2>
      {/* 676 : le feu le garde 24 h, le Registre le garde (Uriel, 24/12). */}
      <p className={styles.reste}>Il part aussi au Registre, et y reste.</p>
      {facon === 'ecrire' ? (
        <Ecrire monMot={monMot} onFini={onFermer} />
      ) : (
        <Parler monMot={monMot} onFini={onFermer} />
      )}
    </Feuille>
  )
}

function Ecrire({ monMot, onFini }: { monMot: Mot | null; onFini: () => void }) {
  const { poser, retirer } = useGestesDuMot()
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
              retirer.mutate()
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

function Parler({ monMot, onFini }: { monMot: Mot | null; onFini: () => void }) {
  const { poser, retirer } = useGestesDuMot()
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
            retirer.mutate()
            onFini()
          }}
        >
          Retirer mon mot
        </Button>
      )}
    </div>
  )
}
