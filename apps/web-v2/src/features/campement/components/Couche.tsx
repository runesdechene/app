/**
 * QUOI     — l'étape 3 du partage (maquette du 14/12) : « Par-dessus, si tu veux », rien, un
 *            sondage ou une énigme. Le sondage : une question, deux à quatre choix. L'énigme : une
 *            question, deux à quatre réponses, et on touche la bonne. L'équipe peut signer son
 *            sondage « Runes de Chêne » : il devient officiel.
 * POURQUOI — la page garde le brouillon (`lib/couche.ts`) ; ici, seulement l'écrire.
 */
import embleme from '@/assets/ui/embleme.png'
import { useMoi } from '@/shared/hooks/useMoi'
import { Interrupteur } from '@/shared/ui/Interrupteur'
import { CHOIX_MAX, GENRES, type Brouillon } from '../lib/couche'
import styles from './Partager.module.css'

export function Couche({
  brouillon: b,
  onChange,
}: {
  brouillon: Brouillon
  onChange: (b: Brouillon) => void
}) {
  const enigme = b.genre === 'Une énigme'
  const equipe = useMoi()?.admin === true
  return (
    <>
      <h2 className={styles.etape}>
        <span className={styles.cire}>3</span>Par-dessus, si tu veux
      </h2>
      <div className={styles.formats}>
        {GENRES.map((g) => (
          <button
            key={g}
            type="button"
            className={[styles.format, g === b.genre && styles.choisi].filter(Boolean).join(' ')}
            aria-pressed={g === b.genre}
            onClick={() => {
              onChange({ ...b, genre: g })
            }}
          >
            {g}
          </button>
        ))}
      </div>
      {b.genre !== 'Rien' && (
        <div className={styles.sondage}>
          <input
            className={styles.titre}
            aria-label={enigme ? 'Ton énigme' : 'Ta question'}
            placeholder={enigme ? 'Ton énigme' : 'Ta question'}
            maxLength={enigme ? 200 : 120}
            value={b.question}
            onChange={(e) => {
              onChange({ ...b, question: e.target.value })
            }}
          />
          {b.choix.map((c, i) => (
            // Les choix ne se retirent pas : leur rang suffit comme clé.
            <div key={i} className={styles.ligneChoix}>
              <input
                className={[styles.choix, enigme && b.bonne === i && styles.bonne]
                  .filter(Boolean)
                  .join(' ')}
                aria-label={`${enigme ? 'Réponse' : 'Choix'} ${String(i + 1)}`}
                placeholder={`${enigme ? 'Réponse' : 'Choix'} ${String(i + 1)}`}
                maxLength={80}
                value={c}
                onChange={(e) => {
                  onChange({ ...b, choix: b.choix.map((x, j) => (j === i ? e.target.value : x)) })
                }}
              />
              {enigme && (
                <button
                  type="button"
                  className={[styles.coche, b.bonne === i && styles.cochee]
                    .filter(Boolean)
                    .join(' ')}
                  aria-pressed={b.bonne === i}
                  onClick={() => {
                    onChange({ ...b, bonne: i })
                  }}
                >
                  la bonne
                </button>
              )}
            </div>
          ))}
          {b.choix.length < CHOIX_MAX && (
            <button
              type="button"
              className={styles.unDePlus}
              onClick={() => {
                onChange({ ...b, choix: [...b.choix, ''] })
              }}
            >
              {enigme ? '+ Une réponse de plus' : '+ Un choix de plus'}
            </button>
          )}
          {!enigme && equipe && (
            <div className={styles.signature}>
              <img className={styles.embleme} src={embleme} alt="" />
              <p className={styles.signe}>
                Au nom de Runes de Chêne
                <span className={styles.aide}>Le sondage devient officiel.</span>
              </p>
              <Interrupteur
                libelle="Au nom de Runes de Chêne"
                actif={b.officiel}
                onChange={(officiel) => {
                  onChange({ ...b, officiel })
                }}
              />
            </div>
          )}
          {enigme && (
            <p className={styles.aide}>
              Touche la bonne réponse. Qui la trouve gagne de l’XP, toi aussi.
            </p>
          )}
        </div>
      )}
    </>
  )
}
