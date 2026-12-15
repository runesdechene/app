import { expect, test } from 'vitest'
import { balayage } from './balayage'

test('un geste assez long et surtout en travers est un balayage', () => {
  expect(balayage(-80, 10)).toBe('gauche')
  expect(balayage(90, -20)).toBe('droite')
})

test('un geste court ou trop vertical n’en est pas un', () => {
  expect(balayage(-40, 0)).toBeNull()
  expect(balayage(-80, 60)).toBeNull()
})
