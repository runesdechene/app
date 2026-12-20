import { expect, test } from 'vitest'
import type { Porteur } from '../api/pantheon'
import { phraseDesTrois, phraseDuPremier } from './pantheon'

const porteur = (autres: Partial<Porteur>): Porteur => ({
  id: 'p',
  nom: 'Tugdual',
  avatar: null,
  moi: false,
  rang: 1,
  nombre: 2,
  motifs: [1, 2],
  depuis: '2026-03-24T10:00:00Z',
  ...autres,
})
const motifs = [
  { id: 1, nom: 'Odin', image: null },
  { id: 2, nom: 'Thor', image: null },
  { id: 3, nom: 'Loki', image: null },
]

test('le premier : ce qu’il a, ce qui lui manque', () => {
  expect(phraseDuPremier(porteur({}), motifs)).toEqual(['2 Fragments.', 'Plus que Loki à trouver.'])
  expect(phraseDuPremier(porteur({ nombre: 3, motifs: [1, 2, 3] }), motifs)).toEqual([
    '3 Fragments.',
    'Tous les motifs du camp.',
  ])
})

test('les trois premiers, moi compris', () => {
  expect(
    phraseDesTrois([
      porteur({ nom: 'Gautier' }),
      porteur({ nom: 'Mathéo' }),
      porteur({ nom: 'Uriel', moi: true }),
    ]),
  ).toBe('Gautier, Mathéo et toi, Porteurs depuis le 24 mars 2026.')
})
