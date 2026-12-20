/**
 * QUOI     — la bande : non-lus d'abord, puis le plus récent ; un nouveau venu en tête, une seule fois.
 */
import { expect, test } from 'vitest'
import { laBande, type Conversation } from './bande'

const c = (id: string, quand: string, nonLus = 0): Conversation => ({
  id,
  nom: id,
  avatar: null,
  nonLus,
  quand,
})

test('les non-lus en tête, puis du plus récent au plus ancien', () => {
  const bande = laBande(
    [
      c('a', '2026-12-20T10:00:00'),
      c('b', '2026-12-20T12:00:00'),
      c('c', '2026-12-19T10:00:00', 2),
    ],
    null,
  )
  expect(bande.map((x) => x.id)).toEqual(['c', 'b', 'a'])
})

test('quelqu’un de nouveau entre en tête ; déjà là, il garde sa place', () => {
  const deja = [c('a', '2026-12-20T10:00:00')]
  expect(laBande(deja, c('n', '')).map((x) => x.id)).toEqual(['n', 'a'])
  expect(laBande(deja, c('a', '')).map((x) => x.id)).toEqual(['a'])
})
