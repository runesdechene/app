/**
 * QUOI     — les phrases du Panthéon : ce qui manque au premier collectionneur, les trois premiers Porteurs.
 * POURQUOI — fonctions pures, testées seules (maquette « Tour du feu », 20/12).
 */
import type { Motif, Porteur } from '../api/pantheon'

export function nomDe(p: Pick<Porteur, 'nom' | 'moi'>) {
  return p.moi ? 'Toi' : p.nom
}

function enumerer(mots: string[]) {
  if (mots.length < 2) return mots.join('')
  return `${mots.slice(0, -1).join(', ')} et ${mots.at(-1) ?? ''}`
}

// « 12 Fragments. Plus que Loki à trouver. »
export function phraseDuPremier(p: Porteur, motifs: Motif[]) {
  const manquent = motifs.filter((m) => !p.motifs.includes(m.id)).map((m) => m.nom)
  const combien = `${String(p.nombre)} Fragment${p.nombre > 1 ? 's' : ''}.`
  if (manquent.length === 0) return [combien, 'Tous les motifs du camp.']
  if (manquent.length > 3) return [combien, `Plus que ${String(manquent.length)} à trouver.`]
  return [combien, `Plus que ${enumerer(manquent)} à trouver.`]
}

const JOUR: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'long' }

export function jourDe(depuis: string, annee = false) {
  return new Date(depuis)
    .toLocaleDateString('fr-FR', annee ? { ...JOUR, year: 'numeric' } : JOUR)
    .replace(/^1 /, '1er ')
}

// « Gautier, Mathéo et toi, Porteurs depuis le 24 mars 2026. »
export function phraseDesTrois(trois: Porteur[]) {
  const premier = trois[0]
  if (!premier) return ''
  const noms = enumerer(trois.map((p) => (p.moi ? 'toi' : p.nom)))
  return `${noms}, Porteurs depuis le ${jourDe(premier.depuis, true)}.`
}
