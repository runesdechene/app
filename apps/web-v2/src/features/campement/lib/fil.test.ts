/**
 * QUOI     — le fil mêle nouvelles et sondages par date, range par jour, et choisit sa une : le
 *            sondage officiel pas encore voté, sinon le dernier lieu ajouté avec une photo.
 */
import { expect, test } from 'vitest'
import type { Nouvelle } from '../api/lireCamp'
import type { Recit } from '../api/lireCampement'
import { laUne, lignesDuFil, parJour } from './fil'

const ajout = (fait: string, quand: string, images = ['https://x/a.webp']) =>
  ({ fait, quand, genre: 'ajout', images }) as Nouvelle
const sondage = (id: string, quand: string, monVote: number | null) =>
  ({ id, quand, sondage: { officiel: true, monVote } }) as Recit

const LIEU = ajout('a1', '2026-12-20T10:00:00')
const SANS_PHOTO = ajout('a2', '2026-12-20T12:00:00', [])

test('nouvelles et sondages se mêlent, le plus récent d’abord ; un récit sans sondage reste dehors', () => {
  const recit = { id: 'r', quand: '2026-12-20T13:00:00', sondage: null } as Recit
  const lignes = lignesDuFil([LIEU, SANS_PHOTO], [recit, sondage('s', '2026-12-20T11:00:00', null)])
  expect(lignes.map((l) => l.cle)).toEqual(['a2', 's', 'a1'])
})

test('la une : le sondage officiel, puis le dernier lieu en photo une fois voté', () => {
  const quand = '2026-12-19T11:00:00'
  expect(laUne(lignesDuFil([SANS_PHOTO, LIEU], [sondage('s', quand, null)]))?.cle).toBe('s')
  expect(laUne(lignesDuFil([SANS_PHOTO, LIEU], [sondage('s', quand, 1)]))?.cle).toBe('a1')
  expect(laUne([])).toBeUndefined()
})

test('rangé par jour : aujourd’hui, hier, puis la date', () => {
  const lignes = lignesDuFil(
    [LIEU, SANS_PHOTO, ajout('h', '2026-12-19T23:50:00'), ajout('v', '2026-12-18T08:00:00')],
    [],
  )
  const jours = parJour(lignes, new Date('2026-12-20T14:00:00').getTime())
  expect(jours.map((j) => [j.jour, j.lignes.length])).toEqual([
    ['Aujourd’hui', 2],
    ['Hier', 1],
    ['vendredi 18', 1],
  ])
})
