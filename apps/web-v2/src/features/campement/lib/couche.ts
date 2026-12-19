/**
 * QUOI     — ce qu'on pose par-dessus un récit (étape 3 du partage) : rien, un sondage ou une
 *            énigme ; le brouillon de la page, et ce qui en part vers la base.
 * POURQUOI — une couche commencée se finit : une question, deux choix au moins (et pour l'énigme,
 *            la bonne parmi eux) ; sinon `versCouche` rend `undefined` et le geste reste bloqué.
 */
import type { RecitAPartager } from '../api/campement'

export const GENRES = ['Rien', 'Un sondage', 'Une énigme'] as const
export type Genre = (typeof GENRES)[number]
export const CHOIX_MAX = 4 // deux à quatre (migs 617, 618)

export type Brouillon = {
  genre: Genre
  question: string
  choix: string[]
  bonne: number | null
  officiel: boolean // le sondage, signé « Runes de Chêne » (l'équipe seule, mig 646)
}
export const BROUILLON_VIDE: Brouillon = {
  genre: 'Rien',
  question: '',
  choix: ['', ''],
  bonne: null,
  officiel: false,
}

export function versCouche(b: Brouillon): RecitAPartager['couche'] | undefined {
  if (b.genre === 'Rien') return null
  const question = b.question.trim()
  // Les choix vides tombent ; la bonne réponse garde son texte, pas son rang d'origine.
  const choix = b.choix.map((c) => c.trim())
  const remplis = choix.filter((c) => c !== '')
  if (question === '' || remplis.length < 2) return undefined
  if (b.genre === 'Un sondage')
    return { sondage: { question, choix: remplis, officiel: b.officiel } }
  const bonne = b.bonne === null ? '' : (choix[b.bonne] ?? '')
  if (bonne === '') return undefined
  return { enigme: { question, reponses: remplis, bonne: remplis.indexOf(bonne) + 1 } }
}
