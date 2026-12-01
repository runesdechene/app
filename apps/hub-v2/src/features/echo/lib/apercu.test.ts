import { expect, test } from 'vitest'
import type { Lettre, Liste } from '../api/apercu'
import { resumer } from './apercu'

const lettre = (l: Partial<Lettre>): Lettre => ({
  id: 1, objet: 'Une lettre', statut: 'envoyee', date: '2026-12-01T20:00:00Z', envoyes: 100, rebonds: 0, ...l,
})
const listes: Liste[] = [
  { cle: 'tous', avecAccord: 3948 },
  { cle: 'porteurs', avecAccord: 250 },
]

test('les abonnés sont ceux de la liste « Tous » qui ont donné leur accord', () => {
  expect(resumer(listes, []).abonnes).toBe(3948)
})

test('sans la liste « Tous », les abonnés sont inconnus, pas zéro', () => {
  expect(resumer([], []).abonnes).toBeNull()
})

test('seules les lettres parties ou en cours comptent, la plus récente en tête', () => {
  const r = resumer(listes, [lettre({ id: 3, statut: 'brouillon' }), lettre({ id: 2, statut: 'en_cours' }), lettre({ id: 1 })])
  expect(r.parties.map((l) => l.id)).toEqual([2, 1])
})

test('le taux de rebonds est celui de la dernière lettre partie', () => {
  const r = resumer(listes, [lettre({ envoyes: 200, rebonds: 5 }), lettre({ id: 2, envoyes: 100, rebonds: 50 })])
  expect(r.tauxDeRebonds).toBe(0.025)
})

test('rien de parti : pas de taux', () => {
  expect(resumer(listes, [lettre({ statut: 'brouillon' })]).tauxDeRebonds).toBeNull()
  expect(resumer(listes, [lettre({ envoyes: 0 })]).tauxDeRebonds).toBeNull()
})
