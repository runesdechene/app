import { expect, test } from 'vitest'
import { clinDOeil, jusquA, parts } from './sondage'

test('les parts restent cachées tant qu’on n’a pas voté', () => {
  expect(parts(null)).toBeNull()
  expect(parts([0, 0])).toEqual([0, 0])
  expect(parts([3, 1])).toEqual([75, 25])
})

test('un sondage du lundi court jusqu’au lundi suivant', () => {
  expect(jusquA('2026-12-14T12:00:00Z')).toBe('jusqu’à lundi')
})

test('le clin d’œil suit le vote', () => {
  const s = { choix: ['Carnac', 'Bibracte'], voix: [3, 1] }
  expect(clinDOeil({ ...s, monVote: null, voix: null })).toBeNull()
  expect(clinDOeil({ ...s, monVote: 1 })).toBe('« Carnac » mène, et tu en es.')
  expect(clinDOeil({ ...s, monVote: 2 })).toMatch(/minorité/)
})
