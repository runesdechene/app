/**
 * QUOI     — le coin du feu (maquette du camp, 14/12) : ceux qui sont là (point vert), ceux passés
 *            dans la journée (plus pâles), ceux qui ont raconté cette semaine (anneau or : un
 *            toucher remonte à leur récit) ; sous chaque nom, son mot du jour.
 * POURQUOI — on voit qui est au camp sans classement : l'ordre dit seulement qui est là maintenant.
 */
import { useRef, useState } from 'react'
import lecture from '@/assets/ui/lecture.svg'
import pause from '@/assets/ui/pause.svg'
import { ilYA } from '@/shared/lib/ilYA'
import { Avatar } from '@/shared/ui/Avatar'
import type { AuFeu } from '../api/lireCamp'
import styles from './Camp.module.css'

export function CoinDuFeu({
  coin,
  auCoin,
  onRevoir,
}: {
  coin: AuFeu[]
  auCoin: number
  onRevoir: (recit: string) => void
}) {
  const autres = auCoin - coin.length
  return (
    <section aria-label="Au coin du feu">
      <p className={styles.surtitre}>Au coin du feu · {auCoin}</p>
      <ul className={styles.coin}>
        {coin.map((p) => (
          <li key={p.id} className={styles.present}>
            <button
              type="button"
              className={styles.portrait}
              data-conteur={p.recit ? true : undefined}
              data-loin={!p.enLigne && !p.recit ? true : undefined}
              disabled={!p.recit}
              aria-label={p.recit ? `Revoir le récit de ${p.nom}` : p.nom}
              onClick={() => {
                if (p.recit) onRevoir(p.recit)
              }}
            >
              <Avatar url={p.avatar} nom={p.nom} taille="petit" />
              {p.enLigne && <span className={styles.enLigne} aria-label="en ligne" />}
            </button>
            <p className={styles.quoi}>
              <strong>{p.nom}</strong>
              {p.motVoix ? <MotVoix src={p.motVoix} nom={p.nom} /> : <Statut au={p} />}
            </p>
          </li>
        ))}
      </ul>
      {autres > 0 && (
        <p className={styles.autres}>
          et {autres} autre{autres > 1 ? 's' : ''}, passés ou conteurs de la semaine
        </p>
      )}
    </section>
  )
}

function Statut({ au }: { au: AuFeu }) {
  const statut =
    au.mot ??
    (au.recitTitre
      ? `a raconté « ${au.recitTitre} »`
      : au.enLigne || !au.vuA
        ? 'au coin du feu'
        : `de passage ${ilYA(au.vuA)}`)
  return (
    <span className={styles.statut} data-loin={!au.enLigne ? true : undefined}>
      {statut}
    </span>
  )
}

// Un mot en vocal : l'élément `<audio>` du navigateur, sous un bouton lecture.
function MotVoix({ src, nom }: { src: string; nom: string }) {
  const audio = useRef<HTMLAudioElement>(null)
  const [enLecture, setEnLecture] = useState(false)
  return (
    <span className={styles.motVoix}>
      <audio
        ref={audio}
        src={src}
        preload="none"
        onPlay={() => {
          setEnLecture(true)
        }}
        onPause={() => {
          setEnLecture(false)
        }}
        onEnded={() => {
          setEnLecture(false)
        }}
      />
      <button
        type="button"
        className={styles.lire}
        aria-label={`${enLecture ? 'Arrêter' : 'Écouter'} le vocal de ${nom}`}
        style={{ '--icone': `url("${enLecture ? pause : lecture}")` }}
        onClick={() => {
          if (enLecture) audio.current?.pause()
          else void audio.current?.play()
        }}
      />
      vocal
    </span>
  )
}
