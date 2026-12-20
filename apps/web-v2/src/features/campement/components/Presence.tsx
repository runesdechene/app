/**
 * QUOI     — qui est là (maquette du 20/12) : les portraits des derniers passés, un point vert sur
 *            ceux en ligne, et les deux comptes. La ligne ouvre la liste ; y toucher quelqu'un ouvre
 *            ses Murmures.
 * POURQUOI — le camp montre qu'il vit sans rien demander à personne : ni statut, ni mot à poser.
 */
import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import { useMoi } from '@/shared/hooks/useMoi'
import { useSurOrdinateur } from '@/shared/hooks/useSurOrdinateur'
import { Avatar } from '@/shared/ui/Avatar'
import { Feuille } from '@/shared/ui/Feuille'
import type { Present } from '../api/lireCamp'
import styles from './Presence.module.css'

const PORTRAITS = 5

export function Presence({
  presents,
  enLigne,
  passes,
}: {
  presents: Present[]
  enLigne: number
  passes: number
}) {
  const [ouverte, setOuverte] = useState(false)
  const [, setAdresse] = useSearchParams()
  const navigate = useNavigate()
  const surOrdinateur = useSurOrdinateur()
  const moi = useMoi()?.id
  // Au téléphone, les Murmures s'ouvrent à côté du camp ; sur ordinateur, dans Messages.
  const murmurer = (id: string) => {
    setOuverte(false)
    if (surOrdinateur) void navigate(`/messages/murmures/${id}`)
    else setAdresse({ tchat: id })
  }
  return (
    <>
      <button
        type="button"
        className={styles.presence}
        onClick={() => {
          setOuverte(true)
        }}
      >
        <span className={styles.portraits} aria-hidden="true">
          {presents.slice(0, PORTRAITS).map((p) => (
            <Portrait key={p.id} present={p} />
          ))}
        </span>
        <span>
          <strong>{enLigne} en ligne</strong> · {passes} passé{passes > 1 ? 's' : ''} aujourd’hui
        </span>
      </button>
      {ouverte && (
        <Feuille
          titre="Qui est là"
          onFermer={() => {
            setOuverte(false)
          }}
        >
          <ul className={styles.liste}>
            {presents.map((p) => (
              <li key={p.id}>
                <button
                  type="button"
                  className={styles.personne}
                  disabled={p.id === moi}
                  aria-label={p.id === moi ? p.nom : `Murmurer à ${p.nom}`}
                  onClick={() => {
                    murmurer(p.id)
                  }}
                >
                  <Portrait present={p} />
                  <strong className={styles.nom}>{p.nom}</strong>
                  {p.enLigne ? 'en ligne' : 'de passage'}
                </button>
              </li>
            ))}
          </ul>
        </Feuille>
      )}
    </>
  )
}

function Portrait({ present: p }: { present: Present }) {
  return (
    <span className={styles.portrait}>
      <Avatar url={p.avatar} nom={p.nom} taille="petit" />
      {p.enLigne && <span className={styles.enLigne} />}
    </span>
  )
}
