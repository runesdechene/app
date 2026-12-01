import { expect, test } from 'vitest'
import type { Message } from '../api/messages'
import type { Suite } from '../api/suites'
import { delai, vueDesParcours } from './parcours'

const suite = (s: Partial<Suite> & Pick<Suite, 'cle'>): Suite => ({ nom: s.cle, active: false, enCours: 0, finis: 0, arretes: 0, etapes: [], ...s })
const etape = (id: number, jour: number, objet = `Mail ${String(id)}`) => ({ id, jour, missiveId: id + 100, objet, envoyes: 0 })
const MESSAGE: Message = { actif: false, objet: 'Merci pour ta réponse', texte: 'Merci {prénom}' }

test('le premier e-mail du jour 0 part une heure après, un jour plus tard se dit', () => {
  expect(delai([0, 3, 7], 0, 'l’inscription')).toBe('1 heure après l’inscription')
  expect(delai([2, 3], 0, 'la commande')).toBe('Jour 2 après la commande')
  expect(delai([0, 3, 7], 1, 'x')).toBe('3 jours plus tard')
  expect(delai([0, 3, 7], 2, 'x')).toBe('4 jours plus tard')
  expect(delai([0, 1], 1, 'x')).toBe('1 jour plus tard')
})

test('les parcours se rangent dans l’ordre de la liste, la première réponse en dernier', () => {
  const vues = vueDesParcours([suite({ cle: 'stand' }), suite({ cle: 'bienvenue' }), suite({ cle: 'apres_achat' })], MESSAGE)
  expect(vues.map((v) => v.cle)).toEqual(['bienvenue', 'apres_achat', 'stand', 'reponse'])
})

test('une suite porte ses e-mails avec leur délai, et ses chiffres seulement quand elle a vécu', () => {
  const [bienvenue, apres] = vueDesParcours(
    [suite({ cle: 'bienvenue', active: true, enCours: 12, finis: 40, arretes: 3, etapes: [etape(1, 0, 'Bienvenue'), etape(2, 3)] }), suite({ cle: 'apres_achat' })],
    undefined,
  )
  expect(bienvenue?.etapes.map((e) => e.quand)).toEqual(['1 heure après l’inscription', '3 jours plus tard'])
  expect(bienvenue?.chiffres).toBe('12 en cours · 40 finis · 3 arrêtés par un achat')
  expect(apres?.chiffres).toBeNull()
})

test('la première réponse est un parcours d’un e-mail, tout de suite, sans lettre ni jour', () => {
  const [reponse] = vueDesParcours(undefined, { ...MESSAGE, actif: true })
  expect(reponse).toMatchObject({ cle: 'reponse', nom: 'Première réponse', actif: true, chiffres: null })
  expect(reponse?.etapes).toEqual([{ id: null, jour: null, quand: 'Tout de suite', objet: 'Merci pour ta réponse', missiveId: null, envoyes: null }])
})

test('un parcours dont la lecture a échoué ne figure pas, les autres restent', () => {
  expect(vueDesParcours(undefined, MESSAGE).map((v) => v.cle)).toEqual(['reponse'])
  expect(vueDesParcours([suite({ cle: 'stand' })], undefined).map((v) => v.cle)).toEqual(['stand'])
})
