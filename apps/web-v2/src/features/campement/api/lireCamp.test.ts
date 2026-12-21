/**
 * QUOI     — la page « Le camp » se lit entière (présents, chiffres, nouvelles, activité) ; fermée,
 *            elle dit « bientôt » ; une nouvelle ou une activité d'un genre inconnu est refusée.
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
  type: { nom: 'Sanctuaires', icone: null, couleur: '#7a5c3e' },
  reactions: [{ id: 'u2', nom: 'Tugdual', avatar: null, emotion: 'applaudir' }],
  position: { lat: 48.5, lng: 2.7 },
  emotions: { applaudir: 5 },
  mienne: 'applaudir',
}
const ACTIVITE = {
  fait: 'enigmes:u3:true:2026-12-21',
  sorte: 'enigmes_reussies',
  quand: '2026-12-21T10:00:00Z',
  qui: { id: 'u3', nom: 'Reini' },
  sujet: null,
  nombre: 3,
}
const CAMP = {
  presents: [
    {
      id: 'u1',
      nom: 'Luna',
      avatar: null,
      en_ligne: true,
      titre: 'Veilleur',
      niveau: 7,
      mot: { texte: 'En route pour Blandy', voix: null, reactions: [], emotions: {}, mienne: null },
      vu_a: '2026-12-20T18:00:00Z',
    },
  ],
  en_ligne: 1,
  passes: 15,
  chiffres: { lieux: 8, decouvertes: 439, porteurs: 3 },
  nouvelles: [NOUVELLE],
  activite: [ACTIVITE],
}

test('le camp se lit entier', () => {
  expect(lireCamp(CAMP)).toMatchObject({
    bientot: false,
    presents: [
      {
        id: 'u1',
        nom: 'Luna',
        avatar: null,
        enLigne: true,
        vuA: '2026-12-20T18:00:00Z',
        mot: { texte: 'En route pour Blandy', voix: null, emotions: { compte: {}, mienne: null } },
      },
    ],
    enLigne: 1,
    passes: 15,
    chiffres: { lieux: 8, decouvertes: 439, porteurs: 3 },
    nouvelles: [
      {
        genre: 'decouvertes',
        qui: { nom: 'Tom' },
        nombre: 12,
        images: ['https://x/a.webp'],
        type: { nom: 'Sanctuaires', icone: null, couleur: '#7a5c3e' },
        reactions: [{ id: 'u2', nom: 'Tugdual', avatar: null, emotion: 'applaudir' }],
        position: { latitude: 48.5, longitude: 2.7 },
        emotions: { compte: { applaudir: 5 }, mienne: 'applaudir' },
      },
    ],
    activite: [{ sorte: 'enigmes_reussies', qui: { id: 'u3', nom: 'Reini' }, nombre: 3 }],
  })
})

test('fermé, le camp dit « bientôt »', () => {
  expect(lireCamp({ bientot: true })).toEqual({ bientot: true })
})

test('une nouvelle d’un genre inconnu est refusée', () => {
  expect(() => lireCamp({ ...CAMP, nouvelles: [{ ...NOUVELLE, genre: 'autre' }] })).toThrow()
})

test('une activité d’une sorte inconnue est refusée', () => {
  expect(() => lireCamp({ ...CAMP, activite: [{ ...ACTIVITE, sorte: 'autre' }] })).toThrow()
})
