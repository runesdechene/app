/**
 * QUOI     — le carrousel mêle nouvelles et récits, le plus récent d'abord, sans les découvertes ni
 *            les sondages seuls ; les braises vont à qui a raconté cette semaine.
 */
import { expect, test } from 'vitest'
import type { Nouvelle } from '../api/lireCamp'
import type { AnnonceDeLaMarque } from '../api/marque'
import type { Recit } from '../api/lireCampement'
import type { Quete } from '../api/quetes'
import { conteurs, lesNouvelles, sorteDe } from './nouvelles'

const nouvelle = (fait: string, quand: string, genre: Nouvelle['genre']) =>
  ({ fait, quand, genre }) as Nouvelle
const recit = (id: string, quand: string, seul = false) =>
  ({ id, quand, seul, auteur: { id: `a-${id}` } }) as Recit

test('nouvelles et récits mêlés, sans découvertes ni sondage seul', () => {
  const cles = lesNouvelles(
    [
      nouvelle('n1', '2026-12-20T10:00:00', 'ajout'),
      nouvelle('n2', '2026-12-20T12:00:00', 'decouvertes'),
    ],
    [recit('r1', '2026-12-20T11:00:00'), recit('r2', '2026-12-20T13:00:00', true)],
    [],
    [],
  ).map((n) => n.cle)
  expect(cles).toEqual(['r1', 'n1'])
})

test('les braises : un récit de moins de sept jours', () => {
  const maintenant = Date.parse('2026-12-20T12:00:00')
  const qui = conteurs(
    [recit('r1', '2026-12-19T12:00:00'), recit('r2', '2026-12-10T12:00:00')],
    maintenant,
  )
  expect([...qui.keys()]).toEqual(['a-r1'])
})

test('les braises : le dernier récit de chacun', () => {
  const maintenant = Date.parse('2026-12-20T12:00:00')
  const r1 = { ...recit('r1', '2026-12-19T12:00:00'), auteur: { id: 'luna' } } as Recit
  const r2 = { ...recit('r2', '2026-12-18T12:00:00'), auteur: { id: 'luna' } } as Recit
  expect(conteurs([r1, r2], maintenant).get('luna')?.id).toBe('r1')
})

test('le filtre : un lieu ajouté, la vie des membres, un récit', () => {
  const sortes = lesNouvelles(
    [
      nouvelle('n1', '2026-12-20T10:00:00', 'ajout'),
      nouvelle('n2', '2026-12-20T11:00:00', 'lieux'),
      nouvelle('n3', '2026-12-20T12:00:00', 'fragment'),
    ],
    [recit('r1', '2026-12-20T13:00:00')],
    [],
    [],
  ).map(sorteDe)
  expect(sortes).toEqual(['recits', 'communaute', 'communaute', 'lieux'])
})

test('seule la quête de la marque de la semaine monte, rangée dans la communauté', () => {
  const quete = (id: string, cree: string, marque: boolean) => ({ id, cree, marque }) as Quete
  const nouvelles = lesNouvelles(
    [],
    [],
    [
      quete('m1', '2026-12-19T12:00:00', true),
      quete('m2', '2026-12-01T12:00:00', true),
      quete('q1', '2026-12-20T09:00:00', false),
    ],
    [],
    Date.parse('2026-12-20T12:00:00'),
  )
  expect(nouvelles.map((n) => n.cle)).toEqual(['m1'])
  expect(nouvelles.map(sorteDe)).toEqual(['communaute'])
})

test('une annonce de la marque monte la première semaine, rangée dans la communauté', () => {
  const annonce = (id: string, quand: string) => ({ id, quand }) as AnnonceDeLaMarque
  const nouvelles = lesNouvelles(
    [],
    [],
    [],
    [annonce('a1', '2026-12-19T12:00:00'), annonce('a2', '2026-12-01T12:00:00')],
    Date.parse('2026-12-20T12:00:00'),
  )
  expect(nouvelles.map((n) => n.cle)).toEqual(['a1'])
  expect(nouvelles.map(sorteDe)).toEqual(['communaute'])
})
