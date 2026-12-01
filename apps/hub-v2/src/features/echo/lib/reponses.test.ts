import { expect, test } from 'vitest'
import type { Reponse } from '../api/reponses'
import { estALire, lienDeReponse, moment, trier } from './reponses'

const reponse = (r: Partial<Reponse>): Reponse => ({
  id: '1', de: 'camille@exemple.fr', nom: 'Camille', objet: 'Re: Loki', texte: 'Merci', genre: 'reponse',
  recuLe: '2026-12-01T17:42:00Z', lu: false, premiere: true, abonne: true, lettre: 'Loki', ...r,
})

test('à lire : une vraie réponse non lue, ni une absence ni une réponse déjà lue', () => {
  expect(estALire(reponse({}))).toBe(true)
  expect(estALire(reponse({ lu: true }))).toBe(false)
  expect(estALire(reponse({ genre: 'absence' }))).toBe(false)
})

test('les absences et désabonnements se rangent à part', () => {
  const t = trier([reponse({ id: 'a' }), reponse({ id: 'b', genre: 'absence' }), reponse({ id: 'c', genre: 'desabonnement' })])
  expect(t.reponses.map((r) => r.id)).toEqual(['a'])
  expect(t.rangees.map((r) => r.id)).toEqual(['b', 'c'])
})

test('le moment : l’heure aujourd’hui, le jour avant (heure de Paris)', () => {
  const maintenant = new Date('2026-12-01T22:00:00Z')
  expect(moment('2026-12-01T17:42:00Z', maintenant)).toBe('18:42')
  expect(moment('2026-11-30T17:42:00Z', maintenant)).toMatch(/30 nov/)
})

test('« Répondre » ouvre la messagerie, avec « Re: » une seule fois', () => {
  expect(lienDeReponse(reponse({ objet: 'Question' }))).toBe('mailto:camille@exemple.fr?subject=Re%3A%20Question')
  expect(lienDeReponse(reponse({ objet: 'Re: Loki' }))).toBe('mailto:camille@exemple.fr?subject=Re%3A%20Loki')
})
