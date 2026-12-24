import { expect, test } from 'vitest'
import { minutes, pics } from './onde'

test('la courbe garde le plus fort de chaque tranche, rapporté au plus fort de tous', () => {
  const son = new Float32Array([0.1, -0.5, 0.2, 0.25, 0, 0])
  expect(pics(son, 3)).toEqual([1, 0.5, 0])
})

test('un silence donne une courbe plate', () => {
  expect(pics(new Float32Array(10), 5)).toEqual([0, 0, 0, 0, 0])
})

test('la durée se lit en minutes', () => {
  expect(minutes(34.4)).toBe('0:34')
  expect(minutes(65)).toBe('1:05')
})
