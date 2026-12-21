/**
 * QUOI     — « Ma quête » : la lancer ou la modifier (maquette « Lancer-quete », 20/12). Une photo si
 *            on en a une, ce qu'on propose (32 signes), une description facultative (280), et quand :
 *            un jour, jusqu'à une date, ou une période ; le rendez-vous si on le sait (l'heure, le
 *            lieu, un mot : mig 661). Une seule à la fois.
 * POURQUOI — rien de plus que la planche : la règle du lendemain se découvre au bilan, pas ici.
 */
import { useState } from 'react'
import appareil from '@/assets/ui/appareil-photo.svg'
import { aLaTaille } from '@/shared/lib/image'
import { Segments } from '@/shared/ui/Segments'
import type { Quand, Quete } from '../api/quetes'
import { useGestesDesQuetes } from '../hooks/useQuetes'
import { Retour } from './FeuilleDeQuete'
import styles from './Tableau.module.css'

const QUANDS = [
  { id: 'jour', libelle: 'Un jour' },
  { id: 'limite', libelle: 'Jusqu’au' },
  { id: 'periode', libelle: 'Une période' },
] as const

// Aujourd'hui, en date locale (AAAA-MM-JJ) : une quête ne commence pas dans le passé.
function aujourdhui() {
  const d = new Date()
  return new Date(d.getTime() - d.getTimezoneOffset() * 60_000).toISOString().slice(0, 10)
}

export function MaQuete({ quete, onRetour }: { quete: Quete | null; onRetour: () => void }) {
  const { poser, retirer } = useGestesDesQuetes()
  const [titre, setTitre] = useState(quete?.titre ?? '')
  const [description, setDescription] = useState(quete?.description ?? '')
  const [photo, setPhoto] = useState<File | string | null>(quete?.photo ?? null)
  const [quand, setQuand] = useState<Quand>(quete?.quand ?? 'jour')
  const [debut, setDebut] = useState(quete?.debut ?? '')
  const [fin, setFin] = useState(quete?.finSaisie ?? '')
  const [heure, setHeure] = useState(quete?.rdv.heure ?? '')
  const [lieu, setLieu] = useState(quete?.rdv.lieu ?? '')
  const [mot, setMot] = useState(quete?.rdv.mot ?? '')
  const [apercu, setApercu] = useState(quete?.photo ? aLaTaille(quete.photo, 720) : null)

  const lancer = () => {
    poser.mutate(
      {
        id: quete?.id ?? null,
        titre: titre.trim(),
        description: description.trim(),
        photo,
        quand,
        debut: debut || null,
        fin: fin || null,
        rdv: { heure: heure || null, lieu: lieu.trim() || null, mot: mot.trim() || null },
      },
      { onSuccess: onRetour },
    )
  }

  return (
    <form
      className={styles.feuille}
      aria-label="Ma quête"
      onSubmit={(e) => {
        e.preventDefault()
        lancer()
      }}
    >
      <header className={styles.enteteQuete}>
        <h2 className={styles.titre}>Ma quête</h2>
        <p className={styles.sousTitre}>Une seule à la fois</p>
      </header>
      <Retour onRetour={onRetour} />

      <label className={styles.photo}>
        <input
          type="file"
          accept="image/*"
          className={styles.cache}
          aria-label="Ajouter une photo"
          onChange={(e) => {
            const fichier = e.target.files?.[0]
            if (!fichier) return
            setPhoto(fichier)
            setApercu(URL.createObjectURL(fichier))
          }}
        />
        {apercu ? (
          <img className={styles.apercu} src={apercu} alt="" />
        ) : (
          <>
            <i className={styles.picto} style={{ '--icone': `url("${appareil}")` }} />
            <span>Une photo, si tu en as une</span>
          </>
        )}
      </label>

      <label className={styles.champ}>
        Ce que je propose
        <input
          className={styles.saisieTitre}
          value={titre}
          maxLength={32}
          autoComplete="off"
          placeholder="Boire une chope à Rennes"
          onChange={(e) => {
            setTitre(e.target.value)
          }}
        />
        <textarea
          className={styles.saisie}
          value={description}
          maxLength={280}
          rows={2}
          aria-label="Description, facultative"
          placeholder="Décris-la en quelques mots, si tu veux"
          onChange={(e) => {
            setDescription(e.target.value)
          }}
        />
      </label>

      <fieldset className={styles.champ}>
        <legend className={styles.legende}>Quand, si tu le sais</legend>
        <Segments libelle="Quand" options={QUANDS} valeur={quand} onChange={setQuand} />
        <div className={styles.dates}>
          <input
            type="date"
            className={styles.saisie}
            aria-label="Date"
            min={aujourdhui()}
            value={debut}
            onChange={(e) => {
              setDebut(e.target.value)
              if (fin && fin < e.target.value) setFin('')
            }}
          />
          {quand === 'periode' && (
            <>
              <span>au</span>
              <input
                type="date"
                className={styles.saisie}
                aria-label="Date de fin"
                min={debut || aujourdhui()}
                value={fin}
                onChange={(e) => {
                  setFin(e.target.value)
                }}
              />
            </>
          )}
        </div>
      </fieldset>

      <fieldset className={styles.champ}>
        <legend className={styles.legende}>Le rendez-vous, si tu le sais</legend>
        <div className={styles.dates}>
          <input
            type="time"
            className={styles.saisie}
            aria-label="Heure"
            value={heure}
            onChange={(e) => {
              setHeure(e.target.value)
            }}
          />
          <input
            className={styles.saisie}
            aria-label="Lieu du rendez-vous"
            value={lieu}
            maxLength={80}
            autoComplete="off"
            placeholder="Parking du moulin, Osselle"
            onChange={(e) => {
              setLieu(e.target.value)
            }}
          />
        </div>
        <textarea
          className={styles.saisie}
          value={mot}
          maxLength={200}
          rows={2}
          aria-label="Un mot pour s’organiser"
          placeholder="Covoiturage depuis Lyon, départ 8 h"
          onChange={(e) => {
            setMot(e.target.value)
          }}
        />
      </fieldset>

      <button type="submit" className={styles.lancer} disabled={!titre.trim() || poser.isPending}>
        {quete ? 'Modifier ma quête' : 'Lancer ma quête'}
      </button>
      {poser.isError && <p className={styles.erreur}>Ta quête n’est pas partie. Réessaie.</p>}
      {quete && (
        <button
          type="button"
          className={styles.retirer}
          disabled={retirer.isPending}
          onClick={() => {
            retirer.mutate(quete.id, { onSuccess: onRetour })
          }}
        >
          Retirer ma quête
        </button>
      )}
    </form>
  )
}
