/**
 * QUOI     — l'accueil d'Écho, « Ce qui t'attend » : les personnes qui ont répondu à une lettre et attendent ta réponse,
 *            chacune avec un champ pour lui répondre d'ici (Envoyer, ou Passer) ; ce qu'Écho a rangé seul aujourd'hui ;
 *            puis les chiffres des lettres (abonnés, rebonds) et les dernières lettres parties.
 * POURQUOI — Uriel ne peut pas répondre à tout le monde : l'accueil dit qui compte, et se règle en un geste.
 */
import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { Alerte } from '@/shared/ui/Alerte'
import { lireLettres, lireListes } from '../api/apercu'
import type { Reponse } from '../api/reponses'
import { useMarquerReponse, useReponses } from '../hooks/useReponses'
import { resumer } from '../lib/apercu'
import { estALire, filDuJour, ilYa } from '../lib/reponses'
import styles from './Apercu.module.css'
import { Pastille } from '@/shared/ui/Pastille'
import { Repondre } from './Repondre'
import { TableauDeLettres } from './TableauDeLettres'

const nombre = new Intl.NumberFormat('fr-FR')
const pourcent = new Intl.NumberFormat('fr-FR', { style: 'percent', maximumFractionDigits: 1 })
const jourEnTete = new Intl.DateTimeFormat('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'Europe/Paris' })

const majuscule = (t: string) => t.charAt(0).toUpperCase() + t.slice(1)
const prenomDe = (r: Reponse) => r.nom?.trim().split(/\s+/)[0] ?? r.de

function titreDe(n: number): string {
  if (n === 0) return 'Tout est répondu'
  return n === 1 ? '1 personne attend ta réponse' : `${String(n)} personnes attendent ta réponse`
}

function Carte({ r, ouverte, onOuvrir, onEnvoyee }: { r: Reponse; ouverte: boolean; onOuvrir: () => void; onEnvoyee: () => void }) {
  const marquer = useMarquerReponse()
  const entete = (
    <div className={styles.tete}>
      <span className={styles.avatar} aria-hidden="true">{(r.nom ?? r.de).trim().charAt(0).toUpperCase()}</span>
      <div className={styles.qui}>
        <div className={styles.nom}>{r.nom ?? r.de}</div>
        {r.lettre && <div className={styles.sur}>a répondu à « {r.lettre} »</div>}
      </div>
      <span className={styles.quand}>{ilYa(r.recuLe)}</span>
    </div>
  )
  if (!ouverte) {
    return (
      <button type="button" className={styles.carteCompacte} onClick={onOuvrir}>
        {entete}
        <p className={styles.extrait}>{r.texte || r.objet}</p>
      </button>
    )
  }
  return (
    <article className={styles.carte}>
      {entete}
      <div className={styles.pastilles}>
        {r.premiere && <Pastille ton="encre">Première réponse</Pastille>}
        <Pastille ton={r.abonne ? 'ok' : 'neutre'} point>{r.abonne ? 'Abonné' : 'Pas abonné'}</Pastille>
      </div>
      <p className={styles.message}>{r.texte || 'Aucun texte.'}</p>
      <Repondre
        r={r}
        onEnvoyee={onEnvoyee}
        ecarter={{ libelle: marquer.isPending ? 'Un instant…' : 'Passer', onClick: () => { marquer.mutate({ id: r.id, lu: true }) } }}
      />
    </article>
  )
}

export function Apercu() {
  const listes = useQuery({ queryKey: ['echo-listes'], queryFn: lireListes })
  const lettres = useQuery({ queryKey: ['echo-lettres'], queryFn: lireLettres })
  const reponses = useReponses()
  const [ouverte, setOuverte] = useState<string | null>(null)
  // Les réponses qu'on vient d'envoyer quittent la liste : on garde de quoi dire « envoyée », à leur place.
  const [envoyees, setEnvoyees] = useState<string[]>([])

  if (listes.isError || lettres.isError) {
    return <div className={styles.accueil}><Alerte ton="erreur" titre="L’accueil n’a pas pu être lu">Recharge la page.</Alerte></div>
  }
  if (!listes.data || !lettres.data) return <div className={styles.accueil}><p className={styles.doux}>Chargement…</p></div>

  const { abonnes, parties, tauxDeRebonds } = resumer(listes.data, lettres.data)
  // Tant que les réponses ne sont pas lisibles (base pas prête), aucune carte : on ne dit pas « tout est répondu ».
  const attendent = reponses.data ? reponses.data.filter(estALire) : []
  const choisie = attendent.find((r) => r.id === ouverte) ?? attendent[0]
  const fil = reponses.data ? filDuJour(reponses.data) : []

  return (
    <div className={styles.accueil}>
      <p className={styles.date}>{majuscule(jourEnTete.format(new Date()))}</p>
      <h1 className={styles.titre}>{reponses.data ? titreDe(attendent.length) : 'Ce qui t’attend'}</h1>
      {reponses.data && attendent.length > 0 && (
        <p className={styles.chapeau}>Pour chacune, écris ta réponse ici : elle part dans sa conversation. Ou passe.</p>
      )}
      {reponses.error && <Alerte ton="attention" titre="Les réponses ne sont pas lisibles">{reponses.error.message}</Alerte>}

      {envoyees.length > 0 && (
        <div className={styles.cartes}>
          {envoyees.map((nom) => <Alerte key={nom} ton="succes" titre={`Réponse envoyée à ${nom}.`}>Elle est rangée dans la conversation.</Alerte>)}
        </div>
      )}

      {attendent.length > 0 && (
        <>
          <div className={styles.section}><h2>Ce qui t’attend</h2><span>De la plus récente à la plus ancienne</span></div>
          <div className={styles.cartes}>
            {attendent.map((r) => (
              <Carte
                key={r.id}
                r={r}
                ouverte={r.id === choisie?.id}
                onOuvrir={() => { setOuverte(r.id) }}
                onEnvoyee={() => { setEnvoyees((e) => [...e, prenomDe(r)]) }}
              />
            ))}
          </div>
        </>
      )}

      {fil.length > 0 && (
        <>
          <div className={styles.section}><h2>Aujourd’hui</h2><span>Ce qu’Écho a rangé seul</span></div>
          <ul className={styles.fil}>{fil.map((ligne) => <li key={ligne}>{ligne}</li>)}</ul>
        </>
      )}

      <div className={styles.section}><h2>Les lettres</h2></div>
      <p className={styles.chiffres}>
        <strong>{abonnes === null ? '—' : nombre.format(abonnes)}</strong> abonnés
        <span aria-hidden="true" className={styles.sep} />
        <strong>{tauxDeRebonds === null ? '—' : pourcent.format(tauxDeRebonds)}</strong> de rebonds, dernière lettre
      </p>
      {parties.length === 0 ? (
        <p className={styles.doux}>Aucune lettre n’est encore partie.</p>
      ) : (
        <TableauDeLettres lettres={parties.slice(0, 5)} />
      )}
    </div>
  )
}
