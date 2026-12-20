/**
 * QUOI     — les archives du tableau : les quêtes passées, leur issue dans la phrase (« ✓ Gautier,
 *            réussie le 28 novembre »). Sur ma quête passée, j'ajoute un souvenir (photo, vidéo ou
 *            voix) ; un souvenir se touche pour s'ouvrir en grand dans la bulle.
 */
import { useState } from 'react'
import ajouter from '@/assets/ui/plus.svg'
import type { Quete } from '../api/quetes'
import { useArchives, useGestesDesQuetes } from '../hooks/useQuetes'
import { issueLe } from '../lib/quetes'
import { Retour } from './FeuilleDeQuete'
import { Visage } from './Visage'
import styles from './Tableau.module.css'

function genre(url: string) {
  if (/\.(mp4|mov)$/.test(url)) return 'video'
  if (/\.(webm|m4a)$/.test(url)) return 'voix'
  return 'photo'
}

export function ArchivesDesQuetes({ onRetour }: { onRetour: () => void }) {
  const archives = useArchives()
  const [grand, setGrand] = useState<string | null>(null)

  if (grand) {
    return (
      <div className={styles.grand}>
        <Retour
          onRetour={() => {
            setGrand(null)
          }}
        />
        {genre(grand) === 'photo' && <img src={grand} alt="" />}
        {genre(grand) === 'video' && <video src={grand} controls autoPlay playsInline />}
        {genre(grand) === 'voix' && <audio src={grand} controls autoPlay />}
      </div>
    )
  }
  return (
    <div className={styles.feuille}>
      <header className={styles.enteteQuete}>
        <h2 className={styles.titre}>Archives</h2>
        <p className={styles.sousTitre}>Les quêtes passées</p>
      </header>
      <Retour onRetour={onRetour} />
      <ul className={styles.liste} data-archives>
        {archives?.map((q) => (
          <Passee key={q.id} quete={q} onVoir={setGrand} />
        ))}
      </ul>
    </div>
  )
}

function Passee({ quete: q, onVoir }: { quete: Quete; onVoir: (url: string) => void }) {
  const { souvenir } = useGestesDesQuetes()
  return (
    <li className={styles.ligne}>
      {q.souvenir && genre(q.souvenir) === 'photo' ? (
        <button
          type="button"
          className={styles.souvenir}
          aria-label="Voir le souvenir"
          onClick={() => {
            if (q.souvenir) onVoir(q.souvenir)
          }}
        >
          <img src={q.souvenir} alt="" />
        </button>
      ) : q.souvenir ? (
        <button
          type="button"
          className={styles.souvenir}
          aria-label="Voir le souvenir"
          onClick={() => {
            if (q.souvenir) onVoir(q.souvenir)
          }}
        >
          <Visage quete={q} />
        </button>
      ) : (
        <Visage quete={q} />
      )}
      <div className={styles.texte}>
        <b className={styles.nom}>{q.titre}</b>
        <span className={styles.signature}>
          {q.issue && <i className={styles.issue} data-issue={q.issue} />}
          {issueLe(q)}
        </span>
      </div>
      {q.mienne && q.issue && !q.souvenir && (
        <label className={styles.ajouter} title="Ajouter un souvenir">
          <input
            type="file"
            accept="image/*,video/*,audio/*"
            className={styles.cache}
            aria-label="Ajouter un souvenir"
            disabled={souvenir.isPending}
            onChange={(e) => {
              const fichier = e.target.files?.[0]
              if (fichier) souvenir.mutate({ id: q.id, fichier })
            }}
          />
          <i className={styles.picto} style={{ '--icone': `url("${ajouter}")` }} />
        </label>
      )}
    </li>
  )
}
