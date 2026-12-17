/**
 * QUOI     — la page « Le camp » se lit entière (coin du feu, mot et ses réactions, chiffres, hauts faits), fermée
 *            elle dit « bientôt », et un haut fait mal formé est refusé.
 */
import { expect, test } from 'vitest'
import { lireCamp } from './lireCamp'

const CAMP = {
  porteur: true,
  coin: [
    {
      id: 'u1',
      nom: 'Luna',
      avatar: null,
      vu_a: '2026-12-15T20:00:00Z',
      en_ligne: true,
      recit: 'r1',
      recit_titre: 'Le four à chaux',
      mot: 'Je lis la Guerre des Gaules',
      mot_voix: null,
      reactions: [
        { qui: 'u3', nom: 'Tom', avatar: null, emotion: 'emerveille', note: 'César !', moi: false },
      ],
      emotions: { emerveille: 1 },
      mienne: null,
      reponses: 2,
    },
  ],
  au_coin: 14,
  mon_mot: { texte: null, voix: 'https://x/v.webm', created_at: '2026-12-15T20:00:00Z' },
  chiffres: { recits: 23, emotions: 412, nouveaux: 3 },
  hauts_faits: [
    {
      fait: 'lieux:u2:50',
      qui: 'u2',
      nom: 'Tom',
      avatar: null,
      genre: 'lieux',
      sujet: 'Château de Jonjeac',
      palier: 50,
      quand: '2026-12-14T20:00:00Z',
      emotions: { applaudir: 8, merci: 1 },
      mienne: 'applaudir',
    },
  ],
}

test('le camp se lit entier', () => {
  expect(lireCamp(CAMP)).toMatchObject({
    bientot: false,
    coin: [
      {
        nom: 'Luna',
        enLigne: true,
        recit: 'r1',
        mot: 'Je lis la Guerre des Gaules',
        reactions: [{ nom: 'Tom', emotion: 'emerveille', note: 'César !', moi: false }],
        emotions: { compte: { emerveille: 1 }, mienne: null },
        reponses: 2,
      },
    ],
    auCoin: 14,
    monMot: { texte: null, voix: 'https://x/v.webm' },
    chiffres: { recits: 23, emotions: 412, nouveaux: 3 },
    hautsFaits: [
      {
        fait: 'lieux:u2:50',
        qui: { nom: 'Tom' },
        genre: 'lieux',
        palier: 50,
        emotions: { compte: { applaudir: 8, merci: 1 }, mienne: 'applaudir' },
      },
    ],
  })
})

test('sans mot, mon mot est vide', () => {
  expect(lireCamp({ ...CAMP, mon_mot: null })).toMatchObject({ monMot: null })
})

test('fermé, le camp dit « bientôt »', () => {
  expect(lireCamp({ bientot: true })).toEqual({ bientot: true })
})

test('un haut fait sans émotions est refusé', () => {
  const [fait] = CAMP.hauts_faits
  expect(() => lireCamp({ ...CAMP, hauts_faits: [{ ...fait, emotions: null }] })).toThrow()
})
