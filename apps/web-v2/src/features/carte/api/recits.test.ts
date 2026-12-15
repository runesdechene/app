import { expect, test } from 'vitest'
import { lireRecitsSurLaCarte } from './recits'

test('un récit sur la carte se lit, sans le lieu', () => {
  const r = {
    id: 'r1',
    titre: 'Le four à chaux',
    zone: 'Lot',
    lat: 44.55,
    lng: 1.45,
    auteur: { nom: 'Luna', avatar: null },
  }
  expect(lireRecitsSurLaCarte([r])).toEqual([r])
  expect(() => lireRecitsSurLaCarte([{ ...r, lat: null }])).toThrow()
})
