import { beforeEach, expect, test } from 'vitest'
import { marquerQuetesVues, marquerRecitVu, quetesPasVues, recitVu } from './vus'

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

test('le tableau compte les quêtes pas encore vues, à part des récits', () => {
  marquerRecitVu('q1')
  expect(quetesPasVues(['q1', 'q2'])).toBe(2)
  marquerQuetesVues(['q1'])
  expect(quetesPasVues(['q1', 'q2'])).toBe(1)
})
