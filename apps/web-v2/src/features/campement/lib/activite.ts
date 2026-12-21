/**
 * QUOI     — ce que dit une gélule de « L'activité » : l'action (« a réussi 3 énigmes ») et son
 *            moment (« 12 min », ou « récemment » pour une visite sur place).
 * POURQUOI — une visite sur place ne dit jamais l'heure (Uriel, 21/12) : on saurait où est la
 *            personne en ce moment. « Récemment » sous deux heures, puis « aujourd'hui », « hier ».
 */
import type { Activite } from '../api/lireCamp'
import { depuis } from '@/shared/lib/ilYA'

const HEURE = 60 * 60 * 1000

const un = (n: number, seul: string, plusieurs: string) => (n > 1 ? plusieurs : seul)

export function action(a: Activite): string {
  const n = a.nombre ?? 1
  switch (a.sorte) {
    case 'visite':
      return `a visité sur place ${a.sujet ?? 'un lieu'}`
    case 'enigmes_reussies':
      return `a réussi ${un(n, 'une énigme', `${String(n)} énigmes`)}`
    case 'enigmes_manquees':
      return `a échoué ${un(n, 'une énigme', `${String(n)} énigmes`)}`
    case 'decouvertes':
      return `a découvert ${un(n, 'un lieu', `${String(n)} lieux`)} à distance`
    case 'ajout':
      return 'a ajouté un lieu'
    case 'quete':
      return 'a lancé une quête'
    case 'recit':
      return 'a écrit un récit'
  }
}

export function moment(a: Activite, maintenant = Date.now()): string {
  if (a.sorte !== 'visite') return depuis(a.quand, maintenant)
  const quand = new Date(a.quand)
  if (maintenant - quand.getTime() < 2 * HEURE) return 'récemment'
  return quand.toDateString() === new Date(maintenant).toDateString() ? 'aujourd’hui' : 'hier'
}

// Après un échec, on encourage ; sinon, on félicite.
export const geste = (a: Activite) => (a.sorte === 'enigmes_manquees' ? 'Encourager' : 'Féliciter')
