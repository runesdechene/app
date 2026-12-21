/**
 * QUOI     — les phrases d'une quête : sa date (« samedi 23 janvier », « jusqu'au 31 janvier »,
 *            « du 23 au 25 janvier »), sa signature, son issue aux archives.
 * POURQUOI — fonctions pures, testées seules (maquette « Tour du feu », 20/12).
 */
import type { Quete } from '../api/quetes'

export const MARQUE = 'Runes de Chêne'

function ecrire(date: string, options: Intl.DateTimeFormatOptions) {
  return new Date(`${date}T12:00`).toLocaleDateString('fr-FR', options).replace(/\b1(?= |$)/, '1er')
}

const JOUR: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'long' }

export function dater(q: Pick<Quete, 'quand' | 'debut' | 'finSaisie'>): string {
  if (!q.debut) return ''
  if (q.quand === 'limite') return `jusqu’au ${ecrire(q.debut, JOUR)}`
  if (q.quand === 'jour' || !q.finSaisie || q.finSaisie === q.debut) {
    return ecrire(q.debut, { weekday: 'long', ...JOUR })
  }
  const memeMois = q.debut.slice(0, 7) === q.finSaisie.slice(0, 7)
  return `du ${ecrire(q.debut, memeMois ? { day: 'numeric' } : JOUR)} au ${ecrire(q.finSaisie, JOUR)}`
}

export function auteur(q: Pick<Quete, 'marque' | 'mienne' | 'auteur'>) {
  if (q.marque) return MARQUE
  return q.mienne ? 'Toi' : q.auteur.nom
}

// « Rémy, samedi 16 janvier », « Nepherys » sans date.
export function signature(q: Quete) {
  const quand = dater(q)
  return quand ? `${auteur(q)}, ${quand}` : auteur(q)
}

// Aux archives : « Gautier, réussie le 28 novembre » ; sans bilan, « terminée ».
export function issueLe(q: Quete) {
  const verbe = q.issue === 'reussie' ? 'réussie' : q.issue === 'echouee' ? 'échouée' : 'terminée'
  return `${auteur(q)}, ${verbe} le ${ecrire(q.fin, JOUR)}`
}

// L'heure d'un rendez-vous : « 9 h », « 9 h 30 ».
export function heureDe(hhmm: string) {
  const [h = '0', m = '00'] = hhmm.split(':')
  return m === '00' ? `${String(Number(h))} h` : `${String(Number(h))} h ${m}`
}

// Qui en est : « 3 en sont », « Tu en es », « Toi et 3 autres en sont ».
export function partantsDe(q: Pick<Quete, 'partants' | 'enSuis'>) {
  const n = q.partants.length
  if (!q.enSuis) return n === 1 ? '1 en est' : `${String(n)} en sont`
  if (n === 1) return 'Tu en es'
  return n === 2 ? 'Toi et 1 autre en êtes' : `Toi et ${String(n - 1)} autres en êtes`
}
