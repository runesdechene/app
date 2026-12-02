/**
 * QUOI     — « Qui sont-ils ? » (maquette 771:2639) : ce que les réponses à « Dis-nous qui tu es » disent, pour tous,
 *            les prospects ou les porteurs — une barre par réponse, les dernières attentes et les petits mots, les anniversaires du mois.
 * POURQUOI — écrire des lettres qui leur ressemblent. Les chiffres sont comptés par la base (hub_qui_sont_ils).
 */
import { QUESTIONS, type Question } from '@runes/missives'
import { useQuery } from '@tanstack/react-query'
import { useState, type CSSProperties } from 'react'
import { dateCourte } from '@/shared/lib/dates'
import { Bloc } from '@/shared/ui/Bloc'
import { ChoixSegmente } from '@/shared/ui/ChoixSegmente'
import { EnTeteDePage } from '@/shared/ui/EnTeteDePage'
import { TitreDeSection } from '@/shared/ui/TitreDeSection'
import { lireQuiSontIls, type Parole, type Segment } from '../api/portraits'
import commun from './Missives.module.css'
import styles from './QuiSontIls.module.css'

const SEGMENTS: { valeur: Segment; libelle: string }[] = [
  { valeur: 'tous', libelle: 'Tous' },
  { valeur: 'prospects', libelle: 'Prospects' },
  { valeur: 'porteurs', libelle: 'Porteurs' },
]

// Les questions telles que l'équipe les lit : à la troisième personne.
const TITRES: Record<Question, string> = {
  epoques: 'Quelles collections leur plaisent ?',
  decouverte: 'Comment ils t’ont découvert',
  amene: 'Ce qui les amène',
  plait: 'Ce qui leur plaît',
}

const nombre = new Intl.NumberFormat('fr-FR')

const nomDuMois = () => new Intl.DateTimeFormat('fr-FR', { month: 'long', timeZone: 'Europe/Paris' }).format(new Date())

function moisEnCours(): string {
  const mois = nomDuMois()
  return /^[aeiouéèêâô]/i.test(mois) ? `d’${mois}` : `de ${mois}`
}

/** « demain », « dans 4 jours » : ce qui reste avant un anniversaire de ce mois ; rien s'il est passé. */
function dansJours(jour: number): string | null {
  const aujourdhui = Number(new Intl.DateTimeFormat('fr-FR', { day: 'numeric', timeZone: 'Europe/Paris' }).format(new Date()))
  const reste = jour - aujourdhui
  if (reste < 0) return null
  if (reste === 0) return 'aujourd’hui'
  return reste === 1 ? 'demain' : `dans ${String(reste)} jours`
}

function Barres({ q, compte, libres }: { q: Question; compte: { cle: string; nombre: number }[]; libres: { texte: string; nombre: number }[] }) {
  const parCle = new Map(compte.map((c) => [c.cle, c.nombre]))
  const lignes = QUESTIONS[q].reponses
    .map(([cle, libelle]) => ({ cle, libelle, n: parCle.get(cle) ?? 0 }))
    .sort((a, b) => b.n - a.n)
  const max = Math.max(1, ...lignes.map((l) => l.n))
  return (
    <Bloc>
      <section aria-label={TITRES[q]} className={styles.question}>
        <TitreDeSection titre={TITRES[q]} />
        <ul className={styles.barres}>
          {lignes.map((l) => (
            <li key={l.cle} aria-label={`${l.libelle} : ${String(l.n)}`} className={styles.ligne}>
              <span className={styles.libelle}>{l.libelle}</span>
              <span className={styles.piste}><span className={styles.barre} style={{ '--part': `${String((l.n / max) * 100)}%` } as CSSProperties} /></span>
              <span className={styles.nombre}>{nombre.format(l.n)}</span>
            </li>
          ))}
        </ul>
        {libres.length > 0 && (
          <p className={commun.calme}>
            Ils ont précisé : {libres.map((l) => (l.nombre > 1 ? `${l.texte} (${nombre.format(l.nombre)})` : l.texte)).join(' · ')}
          </p>
        )}
      </section>
    </Bloc>
  )
}

/** Les derniers textes libres d'une question : ce qu'ils attendent, leurs petits mots. */
function Paroles({ titre, vide, liste }: { titre: string; vide: string; liste: Parole[] }) {
  return (
    <Bloc>
      <section aria-label={titre} className={styles.question}>
        <TitreDeSection titre={titre} />
        {liste.length === 0 && <p className={commun.calme}>{vide}</p>}
        {liste.map((a) => (
          <p key={a.id} className={commun.qui}>
            <strong>« {a.texte} »</strong>
            <span className={commun.detail}>{a.nom ?? 'Sans nom'} · {dateCourte(a.le)}</span>
          </p>
        ))}
      </section>
    </Bloc>
  )
}

export function QuiSontIls() {
  const [segment, setSegment] = useState<Segment>('tous')
  const { data, error } = useQuery({ queryKey: ['missives-qui-sont-ils', segment], queryFn: () => lireQuiSontIls(segment) })

  const phrase = data
    ? `${nombre.format(data.repondants)} ${data.repondants > 1 ? 'personnes ont' : 'personne a'} répondu à « Dis-nous qui tu es ». Ce qu’elles aiment, d’où elles viennent, ce qu’elles attendent.`
    : 'Ce que disent les réponses à « Dis-nous qui tu es ».'

  return (
    <div className={commun.ecran}>
      <EnTeteDePage surtitre="Écho" titre="Qui sont-ils ?" phrase={phrase} />
      <ChoixSegmente nom="Qui" options={SEGMENTS} choisi={segment} onChoix={setSegment} />
      {data && (
        <ul className={styles.chiffres} aria-label="En chiffres">
          <li className={commun.liste}>
            <span className={commun.detail}>Ont répondu</span>
            <span className={commun.chiffre}><strong>{nombre.format(data.repondants)}</strong></span>
          </li>
          <li className={commun.liste}>
            <span className={commun.detail}>Anniversaires ce mois-ci</span>
            <span className={commun.chiffre}><strong>{nombre.format(data.anniversaires_du_mois.length)}</strong></span>
          </li>
        </ul>
      )}
      {error && <p role="alert" className={commun.erreur}>Les réponses n’ont pas pu se charger : {error.message}</p>}

      {data?.repondants === 0 && (
        <Bloc>
          <p className={commun.calme}>
            Personne n’a encore répondu. Pour les inviter, mets <code>{'{questionnaire}'}</code> comme adresse d’un lien dans
            une Missive : chacun y recevra son lien. <code>{'{questionnaire}?epoque=celtes'}</code> coche déjà les Celtes.
          </p>
        </Bloc>
      )}

      {data && data.repondants > 0 && (
        <>
          <div className={styles.grille}>
            {(Object.keys(QUESTIONS) as Question[]).map((q) => <Barres key={q} q={q} compte={data.reponses[q] ?? []} libres={data.libres[q] ?? []} />)}
          </div>

          <Paroles titre="Ce qu’ils attendent" vide="Personne n’a encore écrit ce qu’il attend." liste={data.attentes} />
          <Paroles titre="Leurs petits mots" vide="Personne n’a encore laissé de petit mot." liste={data.mots} />
        </>
      )}

      {/* Les anniversaires viennent aussi du stand et de l'appli : ils se montrent même sans répondant. */}
      {data && (
        <Bloc>
          <section aria-label={`Anniversaires ${moisEnCours()}`} className={styles.question}>
            <TitreDeSection titre={`Anniversaires ${moisEnCours()}`} />
            {data.anniversaires_du_mois.length === 0 && <p className={commun.calme}>Aucun ce mois-ci.</p>}
            <ul className={styles.rangs}>
              {data.anniversaires_du_mois.map((a) => (
                <li key={a.id} className={styles.rang}>
                  <span className={styles.avatar} aria-hidden="true">{(a.nom ?? '?').slice(0, 1).toUpperCase()}</span>
                  <span className={styles.nom}>{a.nom ?? 'Sans nom'}</span>
                  <span className={styles.quand}>
                    <strong>{`${String(a.jour)} ${nomDuMois()}`}</strong>
                    <span className={commun.detail}>{dansJours(a.jour)}</span>
                  </span>
                </li>
              ))}
            </ul>
          </section>
        </Bloc>
      )}
    </div>
  )
}
