import { beforeEach, expect, test } from 'vitest'
import { marquerRecitVu, marquerVus, pasVus, recitVu } from './vus'

beforeEach(() => {
  localStorage.clear()
})

test('un récit ouvert est vu, les autres non', () => {
  marquerRecitVu('r1')
  expect(recitVu('r1')).toBe(true)
  expect(recitVu('r2')).toBe(false)
})

test('seuls les 200 derniers sont gardés', () => {
  for (let i = 0; i < 201; i++) marquerRecitVu(`r${String(i)}`)
  expect(recitVu('r0')).toBe(false)
  expect(recitVu('r200')).toBe(true)
})

test('chaque objet compte ce qu’il n’a pas encore montré, à part des autres', () => {
  marquerRecitVu('q1')
  expect(pasVus('quetes', ['q1', 'q2'])).toBe(2)
  marquerVus('quetes', ['q1'])
  expect(pasVus('quetes', ['q1', 'q2'])).toBe(1)
  expect(pasVus('voeux', ['q1'])).toBe(1)
})
