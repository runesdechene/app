/**
 * QUOI     — « Réponses » d'Écho : ce que les gens répondent aux lettres. À gauche la liste (les non lues
 *            marquées d'un point), à droite la lecture. Les absences et les désabonnements par e-mail sont
 *            rangés derrière « Rangées » : jamais à lire.
 * POURQUOI — Uriel ne répond pas à tous, et ne doit pas fouiller une boîte pour trouver ceux qui comptent.
 */
import { useState } from 'react'
import type { Reponse } from '../api/reponses'
import { useMarquerReponse, useReponses } from '../hooks/useReponses'
import { estALire, lienDeReponse, moment, trier } from '../lib/reponses'
import { BarreEcho, PageEcho } from './PageEcho'
import styles from './Reponses.module.css'

const GENRES = { reponse: 'Réponse', absence: 'Absence', desabonnement: 'Désabonnement' } as const

function Lecture({ r }: { r: Reponse }) {
  const marquer = useMarquerReponse()
  return (
    <div className={styles.lecture}>
      <h2 className={styles.titre}>{r.nom ?? r.de}</h2>
      <div className={styles.puces}>
        <span className={styles.puce}>{GENRES[r.genre]}</span>
        {r.premiere && <span className={styles.puce}>Première réponse</span>}
        {r.lettre && <span className={styles.puce}>À propos de « {r.lettre} »</span>}
        <span className={styles.puce}>{r.abonne ? 'Abonné' : 'Pas abonné'}</span>
      </div>
      <p className={styles.texte}>{r.texte || 'Aucun texte.'}</p>
      <div className={styles.actions}>
        {r.genre === 'reponse' && <a className={styles.principal} href={lienDeReponse(r)}>Répondre</a>}
        <button type="button" className={styles.secondaire} disabled={marquer.isPending} onClick={() => { marquer.mutate({ id: r.id, lu: !r.lu }) }}>
          {r.lu ? 'Marquer comme non lue' : 'Marquer comme lue'}
        </button>
      </div>
      {marquer.error && <p role="alert" className={styles.calme}>Le changement n’a pas pu être enregistré.</p>}
    </div>
  )
}

export function Reponses() {
  const { data, error } = useReponses()
  const [ouvert, setOuvert] = useState<string | null>(null)
  const [rangees, setRangees] = useState(false)

  if (error) return <PageEcho titre="Réponses"><p role="alert" className={styles.calme}>{error.message}</p></PageEcho>
  if (!data) return <PageEcho titre="Réponses"><p className={styles.calme}>Chargement…</p></PageEcho>
  if (data.length === 0) {
    return <PageEcho titre="Réponses"><p className={styles.calme}>Aucune réponse pour l’instant. Elles arrivent ici dès qu’on répond à une lettre.</p></PageEcho>
  }

  const { reponses, rangees: autres } = trier(data)
  const liste = rangees ? autres : reponses
  const choisie = liste.find((r) => r.id === ouvert) ?? liste[0]
  return (
    <>
      <BarreEcho titre="Réponses" />
      <div className={styles.ecran}>
        <div className={styles.fil}>
          {liste.map((r) => (
            <button key={r.id} type="button" className={styles.courrier} aria-current={r.id === choisie?.id} onClick={() => { setOuvert(r.id) }}>
              <span className={styles.premiereLigne}>
                {estALire(r) && <span className={styles.point} role="img" aria-label="Non lue" />}
                <span className={styles.nom}>{r.nom ?? r.de}</span>
                <span className={styles.quand}>{moment(r.recuLe)}</span>
              </span>
              <span className={styles.extrait}>{r.texte || r.objet}</span>
            </button>
          ))}
          {liste.length === 0 && <p className={styles.calme}>{rangees ? 'Rien n’est rangé.' : 'Tout est répondu.'}</p>}
          <button type="button" className={styles.bascule} onClick={() => { setRangees(!rangees); setOuvert(null) }}>
            {rangees ? 'Retour aux réponses' : `Rangées : absences et désabonnements (${String(autres.length)})`}
          </button>
        </div>
        {choisie ? <Lecture key={choisie.id} r={choisie} /> : <p className={styles.calme}>Rien à lire.</p>}
      </div>
    </>
  )
}
