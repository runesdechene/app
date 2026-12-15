/**
 * QUOI     — « Sur la Carte » au partage (maquette du 14/12) : nulle part, un lieu ou une zone. On
 *            cherche le lieu par son nom ; en zone, seul son coin part (sa région), pas le lieu.
 * POURQUOI — un lieu ne se dévoile qu'à qui l'a découvert ; une zone paraît sur la Carte (mig 619).
 */
import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import lieuIcone from '@/assets/ui/lieu.svg'
import { chercherLieux, type LieuTrouve } from '../api/campement'
import styles from './Partager.module.css'

const ANCRAGES = ['Nulle part', 'Un lieu', 'Une zone'] as const
export type Ancrage = { genre: (typeof ANCRAGES)[number]; lieu: LieuTrouve | null }

function aide({ genre, lieu }: Ancrage) {
  if (genre === 'Nulle part') return 'Il reste au camp.'
  if (!lieu) return 'Cherche le lieu par son nom.'
  return genre === 'Un lieu'
    ? `${lieu.nom} : il apparaît à qui découvre le lieu.`
    : `${lieu.region ?? 'Autour de ce lieu'} : il apparaît sur la Carte, pour tout le monde.`
}

export function SurLaCarte({
  ancrage,
  onChange,
}: {
  ancrage: Ancrage
  onChange: (a: Ancrage) => void
}) {
  const [texte, setTexte] = useState('')
  const cherche = texte.trim()
  const { data: trouves } = useQuery({
    queryKey: ['campement', 'lieux', cherche],
    queryFn: () => chercherLieux(cherche),
    enabled: ancrage.genre !== 'Nulle part' && !ancrage.lieu && cherche.length >= 2,
  })

  return (
    <div className={styles.carte}>
      <p className={styles.carteTitre}>
        <span className={styles.icone} style={{ '--icone': `url("${lieuIcone}")` }} />
        Sur la Carte
      </p>
      <div className={styles.ancrages}>
        {ANCRAGES.map((g) => (
          <button
            key={g}
            type="button"
            className={[styles.emotion, g === ancrage.genre && styles.choisi]
              .filter(Boolean)
              .join(' ')}
            aria-pressed={g === ancrage.genre}
            onClick={() => {
              onChange({ ...ancrage, genre: g })
            }}
          >
            {g}
          </button>
        ))}
      </div>
      {ancrage.genre !== 'Nulle part' && !ancrage.lieu && (
        <>
          <input
            className={styles.choix}
            aria-label="Chercher un lieu"
            placeholder="Chercher un lieu"
            value={texte}
            onChange={(e) => {
              setTexte(e.target.value)
            }}
          />
          {trouves?.map((l) => (
            <button
              key={l.id}
              type="button"
              className={styles.trouve}
              onClick={() => {
                onChange({ ...ancrage, lieu: l })
              }}
            >
              {l.nom}
              {l.region && <span className={styles.region}> · {l.region}</span>}
            </button>
          ))}
        </>
      )}
      <p className={styles.aide}>
        {aide(ancrage)}
        {ancrage.genre !== 'Nulle part' && ancrage.lieu && (
          <button
            type="button"
            className={styles.changer}
            onClick={() => {
              onChange({ ...ancrage, lieu: null })
            }}
          >
            Changer
          </button>
        )}
      </p>
    </div>
  )
}
