/**
 * QUOI     — la page « Le camp » se lit entière (présents, chiffres, nouvelles) ; fermée, elle dit
 *            « bientôt » ; une nouvelle d'un genre inconnu est refusée.
 */
import { expect, test } from 'vitest'
import { lireCamp } from './lireCamp'

const NOUVELLE = {
  fait: 'decouvertes:u2:2026-12-20',
  genre: 'decouvertes',
  quand: '2026-12-20T12:00:00Z',
  qui: { id: 'u2', nom: 'Tom', avatar: null },
  sujet: null,
  nombre: 12,
  lieu: null,
  region: null,
  images: ['https://x/a.webp'],
  emotions: { applaudir: 5 },
  mienne: 'applaudir',
}
const CAMP = {
  presents: [{ id: 'u1', nom: 'Luna', avatar: null, en_ligne: true, vu_a: '2026-12-20T18:00:00Z' }],
  en_ligne: 1,
  passes: 15,
  chiffres: { lieux: 8, decouvertes: 439, porteurs: 3 },
  nouvelles: [NOUVELLE],
}

test('le camp se lit entier', () => {
  expect(lireCamp(CAMP)).toMatchObject({
    bientot: false,
    presents: [{ id: 'u1', nom: 'Luna', avatar: null, enLigne: true, vuA: '2026-12-20T18:00:00Z' }],
    enLigne: 1,
    passes: 15,
    chiffres: { lieux: 8, decouvertes: 439, porteurs: 3 },
    nouvelles: [
      {
        genre: 'decouvertes',
        qui: { nom: 'Tom' },
        nombre: 12,
        images: ['https://x/a.webp'],
        emotions: { compte: { applaudir: 5 }, mienne: 'applaudir' },
      },
    ],
  })
})

test('fermé, le camp dit « bientôt »', () => {
  expect(lireCamp({ bientot: true })).toEqual({ bientot: true })
})

test('une nouvelle d’un genre inconnu est refusée', () => {
  expect(() => lireCamp({ ...CAMP, nouvelles: [{ ...NOUVELLE, genre: 'autre' }] })).toThrow()
})
