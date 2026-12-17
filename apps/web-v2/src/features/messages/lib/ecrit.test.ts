import { expect, test } from 'vitest'
import { quiEcrit } from './ecrit'

test('personne, un, deux, plusieurs', () => {
  expect(quiEcrit([])).toBeNull()
  expect(quiEcrit(['Gautier'])).toBe('Gautier écrit…')
  expect(quiEcrit(['Gautier', 'Luna'])).toBe('Gautier et Luna écrivent…')
  expect(quiEcrit(['Gautier', 'Luna', 'Rémy'])).toBe('Plusieurs personnes écrivent…')
})
