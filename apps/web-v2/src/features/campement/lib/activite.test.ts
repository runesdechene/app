/**
 * QUOI     — les phrases de « L'activité », et une visite sur place qui ne dit jamais l'heure.
 */
import { expect, test } from 'vitest'
import type { Activite } from '../api/lireCamp'
import { action, moment } from './activite'

const fait = (a: Partial<Activite>): Activite => ({
  fait: 'x',
  sorte: 'recit',
  quand: '2026-12-21T12:00:00',
  qui: { id: 'u1', nom: 'Sköll' },
  sujet: null,
  nombre: null,
  ...a,
})
const MIDI = new Date('2026-12-21T12:00:00').getTime()
const HEURE = 60 * 60 * 1000

test('une gélule dit ce qui s’est passé, au singulier comme au pluriel', () => {
  expect(action(fait({ sorte: 'enigmes_reussies', nombre: 3 }))).toBe('a réussi 3 énigmes')
  expect(action(fait({ sorte: 'enigmes_manquees', nombre: 1 }))).toBe('a échoué une énigme')
  expect(action(fait({ sorte: 'decouvertes', nombre: 4 }))).toBe('a découvert 4 lieux à distance')
  expect(action(fait({ sorte: 'visite', sujet: 'Château de Blandy' }))).toBe(
    'a visité sur place Château de Blandy',
  )
})

test('un fait dit depuis quand, une visite sur place seulement récemment, aujourd’hui ou hier', () => {
  expect(moment(fait({}), MIDI + 12 * 60 * 1000)).toMatch(/^12\smin$/)
  const visite = fait({ sorte: 'visite' })
  expect(moment(visite, MIDI + HEURE)).toBe('récemment')
  expect(moment(visite, MIDI + 3 * HEURE)).toBe('aujourd’hui')
  expect(moment(visite, MIDI + 20 * HEURE)).toBe('hier')
})
