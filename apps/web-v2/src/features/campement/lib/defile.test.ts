import { expect, test } from 'vitest'
import { defileLibre } from './defile'

// Un écran de 800 px, le camp commence à 2 400 px.
test('dans le camp, le fil défile librement', () => {
  expect(defileLibre(2400, 2400, 800, false)).toBe(true)
  expect(defileLibre(3000, 2400, 800, false)).toBe(true)
})

test('dans les récits, il s’arrête à chaque écran', () => {
  expect(defileLibre(1500, 2400, 800, true)).toBe(false)
})

test('entre les deux, il garde ce qu’il faisait', () => {
  expect(defileLibre(2200, 2400, 800, true)).toBe(true)
  expect(defileLibre(2200, 2400, 800, false)).toBe(false)
})
