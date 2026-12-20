/**
 * QUOI     — le carrousel mêle nouvelles et récits, le plus récent d'abord, sans les découvertes ni
 *            les sondages seuls ; les braises vont à qui a raconté cette semaine.
 */
import { expect, test } from 'vitest'
import type { Nouvelle } from '../api/lireCamp'
import type { Recit } from '../api/lireCampement'
import { conteurs, lesNouvelles } from './nouvelles'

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
  ).map((n) => n.cle)
  expect(cles).toEqual(['r1', 'n1'])
})

test('les braises : un récit de moins de sept jours', () => {
  const maintenant = Date.parse('2026-12-20T12:00:00')
  const qui = conteurs(
    [recit('r1', '2026-12-19T12:00:00'), recit('r2', '2026-12-10T12:00:00')],
    maintenant,
  )
  expect([...qui]).toEqual(['a-r1'])
})
