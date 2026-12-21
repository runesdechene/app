import { expect, test } from 'vitest'
import { fondDe, motifDe } from './avatarParDefaut'

test('le prénom dit lui ou elle ; dans le doute, le corbeau', () => {
  expect(motifDe('Rémy')).toBe('lui')
  expect(motifDe('Hélène Durand')).toBe('elle')
  expect(motifDe('Le Marcheur de Plumes')).toBe('corbeau')
  expect(motifDe('Dominique')).toBe('corbeau') // les deux
  expect(motifDe('')).toBe('corbeau')
})

test('le fond suit la première lettre, entre 1 et 7', () => {
  expect(fondDe('Rémy')).toBe(fondDe('Romain'))
  for (const nom of ['Alice', 'Zoé', 'Éric', '', '42']) {
    expect(fondDe(nom)).toBeGreaterThanOrEqual(1)
    expect(fondDe(nom)).toBeLessThanOrEqual(7)
  }
})
