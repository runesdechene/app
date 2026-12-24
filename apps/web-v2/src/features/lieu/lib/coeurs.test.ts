/**
 * QUOI     — les phrases des réactions d'un lieu : qui a réagi, et qui féliciter.
 */
import { expect, test } from 'vitest'
import { libelleFeliciter, phraseDesCoeurs } from './coeurs'

const p = (nom: string) => ({ id: nom, nom, avatar: null })

test('qui a réagi, en une phrase', () => {
  expect(phraseDesCoeurs([])).toBe('')
  expect(phraseDesCoeurs([p('Kelpie')])).toBe('Kelpie a réagi')
  expect(phraseDesCoeurs([p('Kelpie'), p('Luna')])).toBe('Kelpie et Luna ont réagi')
  expect(phraseDesCoeurs([p('Kelpie'), p('Luna'), p('Aelis')])).toBe(
    'Kelpie, Luna et 1 autre ont réagi',
  )
  expect(phraseDesCoeurs(['Kelpie', 'Luna', 'A', 'B', 'C', 'D'].map(p))).toBe(
    'Kelpie, Luna et 4 autres ont réagi',
  )
})

test('féliciter ceux qui ont fait le lieu', () => {
  expect(libelleFeliciter(['Luna', 'Mathéo'])).toBe('Féliciter Luna et Mathéo')
  expect(libelleFeliciter(['Luna', 'Luna'])).toBe('Féliciter Luna')
  expect(libelleFeliciter([])).toBe('Aimer ce lieu')
})
