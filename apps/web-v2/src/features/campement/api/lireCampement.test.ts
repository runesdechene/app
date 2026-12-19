/**
 * QUOI     — le Campement se lit pour un Porteur (ses récits) comme pour les autres (la porte) ;
 *            un récit mal formé est refusé.
 */
import { expect, test } from 'vitest'
import { lireCampement } from './lireCampement'

const RECIT = {
  id: 'r1',
  quand: '2026-12-14T20:00:00Z',
  auteur: { id: 'u1', nom: 'Luna', avatar: null },
  titre: 'Le four à chaux de Roquefortière',
  seul: false,
  texte: null,
  photos: ['https://x/storage/v1/object/public/place-images/places/u1/a.webp'],
  voix: null,
  video: null,
  emotion: 'emerveille',
  evocation: 'Il a chauffé cent ans.',
  emotions: { applaudir: 17 },
  mienne: null,
  moi: false,
  sondage: null,
  enigme: null,
  lieu: null,
  zone: null,
}

test('un Porteur lit ses récits', () => {
  const c = lireCampement({ porteur: true, recits: [RECIT] })
  expect(c).toMatchObject({
    porteur: true,
    recits: [{ titre: RECIT.titre, emotions: { compte: { applaudir: 17 }, mienne: null } }],
  })
})

test('les autres lisent la porte', () => {
  expect(lireCampement({ porteur: false, porteurs: 14, avatars: ['https://x/a.webp'] })).toEqual({
    porteur: false,
    porteurs: 14,
    avatars: ['https://x/a.webp'],
  })
})

test('fermé, le camp dit « bientôt »', () => {
  expect(lireCampement({ bientot: true })).toEqual({ bientot: true, porteur: false })
})

test('un récit sans titre est refusé', () => {
  expect(() => lireCampement({ porteur: true, recits: [{ ...RECIT, titre: null }] })).toThrow()
})

test('un sondage se lit, ses voix cachées tant qu’on n’a pas voté', () => {
  const sondage = {
    question: 'Carnac ?',
    choix: ['Oui', 'Non'],
    officiel: true,
    mon_vote: null,
    votants: 3,
    voix: null,
  }
  const c = lireCampement({ porteur: true, recits: [{ ...RECIT, sondage }] })
  expect(c).toMatchObject({
    recits: [
      {
        sondage: {
          question: 'Carnac ?',
          choix: ['Oui', 'Non'],
          officiel: true,
          monVote: null,
          voix: null,
        },
      },
    ],
  })
})

test('une énigme se lit, sa réponse cachée tant qu’on n’a pas répondu', () => {
  const enigme = {
    question: 'Le carnyx ?',
    choix: ['A', 'B'],
    ma_reponse: null,
    reponse: null,
    trouvee: 2,
  }
  const c = lireCampement({ porteur: true, recits: [{ ...RECIT, enigme }] })
  expect(c).toMatchObject({ recits: [{ enigme: { maReponse: null, reponse: null, trouvee: 2 } }] })
})
