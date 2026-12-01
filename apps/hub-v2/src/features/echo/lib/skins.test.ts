import { contrasteSuffisant } from '@runes/missives'
import { expect, test } from 'vitest'
import { SKINS_DE_BASE } from './skins'

test.each(Object.entries(SKINS_DE_BASE))('le skin de base « %s » est lisible : le moteur de lettres l’accepte', (_nom, couleurs) => {
  expect(contrasteSuffisant(couleurs)).toBe(true)
})
