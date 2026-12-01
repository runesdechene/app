/**
 * QUOI     — les parcours automatiques d'Écho : ce que chacun déclenche, qui y entre, qui en sort ; et leur vue
 *            (nom, état, e-mails avec leur délai) tirée des suites du Hub et du message de première réponse.
 * POURQUOI — l'écran lit des vues toutes prêtes ; les règles d'entrée et de sortie sont celles des migrations 549 à 552.
 */
import type { Message } from '../api/messages'
import type { Suite } from '../api/suites'

export type CleParcours = 'bienvenue' | 'apres_achat' | 'stand' | 'reponse'

export type Description = {
  cle: CleParcours
  /** Ce qui relie ce parcours au précédent, dit dans la liste. */
  suite?: string
  debut: string
  detail: string
  /** Le point de départ des délais : « 1 heure après l'inscription ». */
  depuis: string
  qui: string
  sort: string
}

export const PARCOURS: Description[] = [
  {
    cle: 'bienvenue',
    debut: 'Quelqu’un s’inscrit',
    detail: 'Au flyer, sur le site ou dans l’appli, sans avoir acheté.',
    depuis: 'l’inscription',
    qui: 'Les inscrits qui ont donné leur accord aux nouvelles.',
    sort: 'Dès qu’il achète en ligne : il passe alors à « Après le premier achat ». Ou s’il se désabonne.',
  },
  {
    cle: 'apres_achat',
    suite: 'prend le relais de la Bienvenue',
    debut: 'Première commande en ligne',
    detail: 'Elle arrête la Bienvenue et ouvre ce parcours.',
    depuis: 'la commande',
    qui: 'Tout client, même sans accord aux nouvelles, sauf s’il s’est désabonné.',
    sort: 'S’il se désabonne.',
  },
  {
    cle: 'stand',
    debut: 'Un compte est créé au stand',
    detail: 'Inscription faite pendant un festival.',
    depuis: 'la création du compte',
    qui: 'Tout compte créé au stand, sauf s’il s’est désabonné.',
    sort: 'S’il se désabonne. Il n’entre jamais en même temps dans la Bienvenue.',
  },
  {
    cle: 'reponse',
    debut: 'Quelqu’un répond à une lettre',
    detail: 'Sa toute première réponse, à n’importe quelle lettre.',
    depuis: 'sa réponse',
    qui: 'Les personnes abonnées.',
    sort: 'Une seule fois par personne. Jamais à une absence, à un robot ou à un désabonné.',
  },
]

/** Le premier e-mail (jour 0) part une heure après l'entrée ; les suivants, le nombre de jours qui les sépare. */
export function delai(jours: number[], i: number, depuis: string): string {
  const jour = jours[i] ?? 0
  if (i === 0) return jour === 0 ? `1 heure après ${depuis}` : `Jour ${String(jour)} après ${depuis}`
  const ecart = jour - (jours[i - 1] ?? 0)
  return ecart === 1 ? '1 jour plus tard' : `${String(ecart)} jours plus tard`
}

export type EtapeVue = {
  /** Le numéro de l'étape dans la base ; absent pour le message de première réponse. */
  id: number | null
  jour: number | null
  quand: string
  objet: string
  /** La lettre qui porte l'e-mail ; absente pour le message de première réponse. */
  missiveId: number | null
  envoyes: number | null
}

export type Vue = {
  cle: CleParcours
  nom: string
  actif: boolean
  etapes: EtapeVue[]
  /** « 12 en cours · 40 finis », dit seulement quand le parcours a vécu. */
  chiffres: string | null
}

const NOM_DE_LA_REPONSE = 'Première réponse'

function chiffresDe(s: Suite): string | null {
  if (!s.active && s.enCours === 0 && s.finis === 0 && s.arretes === 0) return null
  const morceaux = [`${String(s.enCours)} en cours`, `${String(s.finis)} finis`]
  if (s.arretes > 0) morceaux.push(`${String(s.arretes)} arrêtés par un achat`)
  return morceaux.join(' · ')
}

/** Les parcours dans l'ordre de la liste ; un parcours dont la lecture a échoué ne figure pas. */
export function vueDesParcours(suites: Suite[] | undefined, message: Message | undefined): Vue[] {
  const vues: Vue[] = []
  for (const description of PARCOURS) {
    if (description.cle === 'reponse') {
      if (message) {
        vues.push({
          cle: 'reponse',
          nom: NOM_DE_LA_REPONSE,
          actif: message.actif,
          chiffres: null,
          etapes: [{ id: null, jour: null, quand: 'Tout de suite', objet: message.objet, missiveId: null, envoyes: null }],
        })
      }
      continue
    }
    const suite = suites?.find((s) => s.cle === description.cle)
    if (!suite) continue
    const jours = suite.etapes.map((e) => e.jour)
    vues.push({
      cle: description.cle,
      nom: suite.nom,
      actif: suite.active,
      chiffres: chiffresDe(suite),
      etapes: suite.etapes.map((e, i) => ({
        id: e.id,
        jour: e.jour,
        quand: delai(jours, i, description.depuis),
        objet: e.objet,
        missiveId: e.missiveId,
        envoyes: e.envoyes,
      })),
    })
  }
  return vues
}
