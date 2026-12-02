import { expect, test } from 'vitest'
import type { Reponse } from '../api/reponses'
import { debutDeReponse, estALire, filDuJour, ilYa, moment, trier } from './reponses'

const reponse = (r: Partial<Reponse>): Reponse => ({
  id: '1', de: 'camille@exemple.fr', nom: 'Camille', objet: 'Re: Loki', texte: 'Merci', genre: 'reponse',
  recuLe: '2026-12-01T17:42:00Z', lu: false, premiere: true, abonne: true, lettre: 'Loki', envoyees: [], ...r,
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

test('le début de ta réponse : « Bonjour » et le prénom, ta signature en bas', () => {
  expect(debutDeReponse({ nom: 'Camille Roussel' })).toBe('Bonjour Camille,\n\n\n\nUriel')
  expect(debutDeReponse({ nom: null })).toBe('Bonjour,\n\n\n\nUriel')
})

test('« il y a… » : minutes, heures, hier, puis la date', () => {
  const maintenant = new Date('2026-12-02T12:00:00Z')
  expect(ilYa('2026-12-02T11:59:40Z', maintenant)).toBe('à l’instant')
  expect(ilYa('2026-12-02T11:48:00Z', maintenant)).toBe('il y a 12 min')
  expect(ilYa('2026-12-02T09:00:00Z', maintenant)).toBe('il y a 3 h')
  expect(ilYa('2026-12-01T09:00:00Z', maintenant)).toBe('hier')
  expect(ilYa('2026-11-20T09:00:00Z', maintenant)).toMatch(/20 nov/)
})

test('le fil du jour : ce que les absences et désabonnements d’aujourd’hui ont rangé', () => {
  const maintenant = new Date('2026-12-02T12:00:00Z')
  const jour = (genre: Reponse['genre'], recuLe: string) => reponse({ genre, recuLe })
  expect(filDuJour([], maintenant)).toEqual([])
  expect(
    filDuJour([jour('absence', '2026-12-02T07:00:00Z'), jour('absence', '2026-12-02T08:00:00Z'), jour('desabonnement', '2026-12-02T06:00:00Z'), jour('absence', '2026-12-01T08:00:00Z'), jour('reponse', '2026-12-02T09:00:00Z')], maintenant),
  ).toEqual(['2 absences rangées, sans réponse envoyée', '1 désabonnement reçu par e-mail, retiré chez nous et chez Shopify'])
})
