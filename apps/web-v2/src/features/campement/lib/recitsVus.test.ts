import { beforeEach, expect, test } from 'vitest'
import { marquerRecitVu, recitVu } from './recitsVus'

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
