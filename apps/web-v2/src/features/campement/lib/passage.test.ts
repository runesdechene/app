/**
 * QUOI     — une tête garde ses couleurs un jour, puis pâlit jusqu'à 48 h.
 */
import { expect, test } from 'vitest'
import { gris } from './passage'

const MAINTENANT = new Date('2026-12-21T12:00:00Z').getTime()
const ilYA = (heures: number) => new Date(MAINTENANT - heures * 60 * 60 * 1000).toISOString()

test('une tête pâlit entre 24 et 48 h', () => {
  expect(gris(ilYA(3), MAINTENANT)).toBe(0)
  expect(gris(ilYA(36), MAINTENANT)).toBeCloseTo(0.46)
  expect(gris(ilYA(50), MAINTENANT)).toBeCloseTo(0.92)
  expect(gris(null, MAINTENANT)).toBe(0)
})
