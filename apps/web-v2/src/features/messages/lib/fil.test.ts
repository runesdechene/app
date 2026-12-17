import { expect, test } from 'vitest'
import type { Message, Passage } from '../api/lireRegistre'
import { entremeler } from './fil'

const KELPIE = { id: 'u9', nom: 'Kelpie', avatar: null }

function message(id: number, quand: string): Message {
  return {
    id,
    canal: 'general',
    canalNom: null,
    canalCouleur: null,
    texte: 'bonjour',
    modifie: false,
    quand,
    auteur: { id: 'u1', nom: 'Uriel', avatar: null },
    moi: false,
    mentions: [],
    mentionneMoi: false,
    reactions: [],
    emotions: { compte: {}, mienne: null },
    cite: null,
    repond: null,
  }
}

const ASH = { id: 'u8', nom: 'Ash', avatar: null }

function arrivee(quand: string, qui = KELPIE): Passage {
  return { id: `arrivee:${qui.id}`, type: 'arrivee', quand, qui, moi: false }
}

test('les passages se rangent entre les messages, à leur heure', () => {
  const fil = entremeler(
    [message(1, '2026-10-01T08:00:00Z'), message(2, '2026-10-01T10:00:00Z')],
    [arrivee('2026-10-01T09:00:00Z')],
    '2026-10-01T08:00:00Z',
  )
  expect(fil.map((l) => l.sorte)).toEqual(['message', 'arrivees', 'message'])
})

test('un passage plus ancien que le premier message chargé ne s’affiche pas', () => {
  const fil = entremeler(
    [message(1, '2026-10-01T08:00:00Z')],
    [arrivee('2026-09-30T08:00:00Z'), arrivee('2026-10-01T12:00:00Z')],
    '2026-10-01T08:00:00Z',
  )
  expect(fil.map((l) => l.sorte)).toEqual(['message', 'arrivees'])
})

test('sans message, rien : un passage ne flotte pas seul', () => {
  expect(entremeler([], [arrivee('2026-10-01T12:00:00Z')], undefined)).toEqual([])
})

test('les arrivées d’affilée, le même jour, font un groupe ; un message ou minuit le coupe', () => {
  const fil = entremeler(
    [message(1, '2026-10-01T08:00:00Z'), message(2, '2026-10-01T12:00:00Z')],
    [
      arrivee('2026-10-01T09:00:00Z', KELPIE),
      arrivee('2026-10-01T10:00:00Z', ASH),
      arrivee('2026-10-01T13:00:00Z', KELPIE),
      arrivee('2026-10-02T09:00:00Z', ASH),
    ],
    '2026-10-01T08:00:00Z',
  )
  expect(fil.map((l) => (l.sorte === 'arrivees' ? l.passages.length : l.sorte))).toEqual([
    'message',
    2,
    'message',
    1,
    1,
  ])
  // Le groupe prend l'heure de sa dernière arrivée.
  expect(fil[1]?.quand).toBe('2026-10-01T10:00:00Z')
})

test('les arrivées restent même si aucun message n’est montré (seule « Activité » cochée)', () => {
  const fil = entremeler([], [arrivee('2026-10-01T12:00:00Z')], '2026-10-01T08:00:00Z')
  expect(fil.map((l) => l.sorte)).toEqual(['arrivees'])
})
