import { expect, test } from 'vitest'
import { enPages, lecture } from './pages'

test('un texte court tient sur une page', () => {
  expect(enPages('Une phrase. Une autre.')).toEqual(['Une phrase. Une autre.'])
})

test('les phrases entières se regroupent tant qu’elles tiennent', () => {
  expect(enPages('Un deux trois. Quatre cinq. Six sept huit.', 30)).toEqual([
    'Un deux trois. Quatre cinq.',
    'Six sept huit.',
  ])
})

test('une phrase trop longue se coupe entre deux mots', () => {
  const pages = enPages('alpha beta gamma delta epsilon zeta', 12)
  expect(pages.join(' ')).toBe('alpha beta gamma delta epsilon zeta')
  for (const p of pages) expect(p.length).toBeLessThanOrEqual(12)
})

test('rien ne se perd, les sauts de ligne compris', () => {
  const texte = 'Première idée.\n\nSeconde idée, plus longue que la première. Fin.'
  expect(enPages(texte, 20).join(' ').replace(/\s+/g, ' ')).toBe(texte.replace(/\s+/g, ' '))
})

test('une page se lit à son rythme, jamais en moins de 5 secondes', () => {
  expect(lecture('Court.')).toBe(5000)
  expect(lecture('x'.repeat(200))).toBe(12000)
})
