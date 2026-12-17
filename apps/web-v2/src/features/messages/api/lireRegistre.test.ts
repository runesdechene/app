/**
 * QUOI     — un message du Registre se lit, celui d'une Compagnie aussi (mig 422).
 */
import { expect, test } from 'vitest'
import { lireRegistre } from './lireRegistre'

const MESSAGE = {
  id: 1,
  canal: 'general',
  texte: 'Bonjour',
  quand: '2026-10-05T08:00:00Z',
  auteur: { id: 'u1', nom: 'Uriel', avatar: null },
  moi: false,
  mentions: [],
  mentionneMoi: false,
  reactions: [],
  emotions: {},
  mienne: null,
}

test('une citation dit l’émotion mise sur le mot ; inconnue ou absente, aucune', () => {
  const cite = { auteur: 'u1', nom: 'Luna', texte: 'lit Pline', voix: null, mot_le: 'x' }
  const lire = (c: object) => lireRegistre([{ ...MESSAGE, cite: c }])[0]?.cite?.emotion
  expect(lire({ ...cite, emotion: 'emu' })).toBe('emu')
  expect(lire({ ...cite, emotion: null })).toBeNull()
  expect(lire({ ...cite, emotion: 'rire' })).toBeNull()
})
