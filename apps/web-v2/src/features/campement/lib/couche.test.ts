import { expect, test } from 'vitest'
import { BROUILLON_VIDE, versCouche } from './couche'

test('rien par-dessus', () => {
  expect(versCouche(BROUILLON_VIDE)).toBeNull()
})

test('un sondage commencé se finit', () => {
  const b = { ...BROUILLON_VIDE, genre: 'Un sondage' as const, question: 'Où ?' }
  expect(versCouche({ ...b, choix: ['Carnac', ''] })).toBeUndefined()
  expect(versCouche({ ...b, choix: [' Carnac', '', 'Bibracte'] })).toEqual({
    sondage: { question: 'Où ?', choix: ['Carnac', 'Bibracte'], officiel: false },
  })
})

test('une énigme a sa bonne réponse, comptée parmi les choix remplis', () => {
  const b = { ...BROUILLON_VIDE, genre: 'Une énigme' as const, question: 'Quoi ?' }
  expect(versCouche({ ...b, choix: ['A', 'B'], bonne: null })).toBeUndefined()
  expect(versCouche({ ...b, choix: ['A', '', 'C'], bonne: 1 })).toBeUndefined()
  expect(versCouche({ ...b, choix: ['A', '', 'C'], bonne: 2 })).toEqual({
    enigme: { question: 'Quoi ?', reponses: ['A', 'C'], bonne: 2 },
  })
})
