import { expect, test } from 'vitest'
import type { Quete } from '../api/quetes'
import { dater, heureDe, issueLe, partantsDe, signature } from './quetes'

const quete = (autres: Partial<Quete>): Quete => ({
  id: 'q',
  titre: 'Explorer Blandy',
  description: null,
  photo: null,
  quand: null,
  debut: null,
  finSaisie: null,
  fin: '2027-01-16',
  issue: null,
  souvenir: null,
  marque: false,
  cree: '2026-12-20T10:00:00Z',
  mienne: false,
  auteur: { id: 'r', nom: 'Rémy', avatar: null },
  rdv: { heure: null, lieu: null, mot: null },
  partants: [],
  enSuis: false,
  mots: 0,
  ...autres,
})

test('la date dit un jour, une limite ou une période', () => {
  expect(dater(quete({ quand: 'jour', debut: '2027-01-16' }))).toBe('samedi 16 janvier')
  expect(dater(quete({ quand: 'limite', debut: '2027-01-31' }))).toBe('jusqu’au 31 janvier')
  expect(dater(quete({ quand: 'periode', debut: '2027-01-23', finSaisie: '2027-01-25' }))).toBe(
    'du 23 au 25 janvier',
  )
  expect(dater(quete({ quand: 'periode', debut: '2027-01-30', finSaisie: '2027-02-01' }))).toBe(
    'du 30 janvier au 1er février',
  )
  expect(dater(quete({}))).toBe('')
})

test('la signature nomme la marque, moi, ou son auteur', () => {
  expect(signature(quete({ quand: 'jour', debut: '2027-01-16' }))).toBe('Rémy, samedi 16 janvier')
  expect(signature(quete({ marque: true }))).toBe('Runes de Chêne')
  expect(signature(quete({ mienne: true }))).toBe('Toi')
})

test('les archives disent l’issue et le jour', () => {
  expect(issueLe(quete({ issue: 'reussie', fin: '2026-11-28' }))).toBe(
    'Rémy, réussie le 28 novembre',
  )
  expect(issueLe(quete({ issue: 'echouee', fin: '2026-11-08' }))).toBe(
    'Rémy, échouée le 8 novembre',
  )
  expect(issueLe(quete({ fin: '2026-11-08' }))).toBe('Rémy, terminée le 8 novembre')
})

test('l’heure d’un rendez-vous', () => {
  expect(heureDe('09:00')).toBe('9 h')
  expect(heureDe('18:30')).toBe('18 h 30')
})

test('qui en est', () => {
  const p = { id: 'a', nom: 'A', avatar: null }
  expect(partantsDe({ partants: [p, p, p], enSuis: false })).toBe('3 en sont')
  expect(partantsDe({ partants: [p], enSuis: true })).toBe('Tu en es')
  expect(partantsDe({ partants: [p, p, p, p], enSuis: true })).toBe('Toi et 3 autres en êtes')
})
