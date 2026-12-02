/**
 * QUOI     — « Réponses » d'Écho : ce que les gens répondent aux lettres. À gauche la liste (les non lues
 *            marquées d'un point), à droite la lecture. Les absences et les désabonnements par e-mail sont
 *            rangés derrière « Rangées » : jamais à lire.
 * POURQUOI — Uriel ne répond pas à tous, et ne doit pas fouiller une boîte pour trouver ceux qui comptent.
 */
import { useState } from 'react'
import { Alerte } from '@/shared/ui/Alerte'
import type { Reponse } from '../api/reponses'
import { useMarquerReponse, useReponses } from '../hooks/useReponses'
import { estALire, lienDeReponse, moment, trier } from '../lib/reponses'
import { BarreEcho, PageEcho } from './PageEcho'
import { Pastille } from './Pastille'
import styles from './Reponses.module.css'

const GENRES = { reponse: 'Réponse', absence: 'Absence', desabonnement: 'Désabonnement' } as const
const TONS = { reponse: 'neutre', absence: 'attention', desabonnement: 'erreur' } as const

const dateComplete = new Intl.DateTimeFormat('fr-FR', { dateStyle: 'long', timeStyle: 'short', timeZone: 'Europe/Paris' })

/** Sa première lettre, en majuscule : l'avatar de quelqu'un qui n'a pas de photo. */
const initiale = (r: Reponse) => (r.nom ?? r.de).trim().charAt(0).toUpperCase() || '?'

function Lecture({ r }: { r: Reponse }) {
  const marquer = useMarquerReponse()
  return (
    <article className={styles.lecture}>
      <header className={styles.entete}>
        <span className={styles.avatar} aria-hidden="true">{initiale(r)}</span>
        <div className={styles.qui}>
          <h2 className={styles.titre}>{r.nom ?? r.de}</h2>
          <span className={styles.adresse}>{r.de}</span>
        </div>
        <time className={styles.date} dateTime={r.recuLe}>{dateComplete.format(new Date(r.recuLe))}</time>
      </header>
      <div className={styles.puces}>
        <Pastille ton={TONS[r.genre]}>{GENRES[r.genre]}</Pastille>
        {r.premiere && <Pastille ton="encre">Première réponse</Pastille>}
        <Pastille ton={r.abonne ? 'ok' : 'neutre'} point>{r.abonne ? 'Abonné' : 'Pas abonné'}</Pastille>
      </div>
      {r.lettre && (
        <p className={styles.contexte}>
          <span className={styles.rubrique}>En réponse à la lettre</span>
          {r.lettre}
        </p>
      )}
      <section className={styles.message} aria-label="Son message">
        <h3 className={styles.objet}>{r.objet}</h3>
        <p className={styles.texte}>{r.texte || 'Aucun texte.'}</p>
      </section>
      <div className={styles.actions}>
        {r.genre === 'reponse' && (
          <a className={styles.principal} href={lienDeReponse(r)}>
            <svg viewBox="0 0 16 16" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M6.5 3L2.5 7l4 4M2.5 7h7a4 4 0 0 1 4 4v1.5" />
            </svg>
            Répondre
          </a>
        )}
        <button type="button" className={styles.secondaire} disabled={marquer.isPending} onClick={() => { marquer.mutate({ id: r.id, lu: !r.lu }) }}>
          {r.lu ? 'Marquer comme non lue' : 'Marquer comme lue'}
        </button>
      </div>
      {marquer.error && <Alerte ton="erreur" titre="Le changement n’a pas pu être enregistré" />}
    </article>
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
              <span className={styles.avatarPetit} aria-hidden="true">{initiale(r)}</span>
              <span className={styles.corps}>
                <span className={styles.premiereLigne}>
                  <span className={styles.nom} data-lu={!estALire(r)}>{r.nom ?? r.de}</span>
                  <span className={styles.quand}>{moment(r.recuLe)}</span>
                </span>
                <span className={styles.extrait}>{r.texte || r.objet}</span>
              </span>
              {estALire(r) && <span className={styles.point} role="img" aria-label="Non lue" />}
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
