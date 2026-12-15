import { expect, test } from 'vitest'
import { ajouterMention, decouper, insererMention, mentionEnCours } from './mentions'

test('une mention en cours : un @ en début ou après une espace, jusqu’au curseur', () => {
  expect(mentionEnCours('Salut @Gau', 10)).toEqual({ debut: 6, recherche: 'Gau' })
  expect(mentionEnCours('@', 1)).toEqual({ debut: 0, recherche: '' })
  expect(mentionEnCours('mon@mail', 8)).toBeNull()
  expect(mentionEnCours('Salut @Gautier ça va', 20, ['Gautier'])).toBeNull()
})

test('une mention suit les espaces (« @le mar ») et s’arrête après un nom choisi', () => {
  expect(mentionEnCours('Salut @le mar', 13)).toEqual({ debut: 6, recherche: 'le mar' })
  const texte = '@Le Marcheur de Plumes merci'
  expect(mentionEnCours(texte, texte.length, ['Le Marcheur de Plumes'])).toBeNull()
  expect(mentionEnCours(`@${'a'.repeat(41)}`, 42)).toBeNull()
})

test('choisir une mention remplace ce qui est tapé par « @Nom », et place le curseur après', () => {
  expect(insererMention('Salut @Gau !', 10, 'Gautier de Bilskimir')).toEqual({
    texte: 'Salut @Gautier de Bilskimir !',
    curseur: 28,
  })
  expect(insererMention('@Lu', 3, 'Luna')).toEqual({ texte: '@Luna ', curseur: 6 })
})

test('un message se découpe : le texte, et les personnes mentionnées', () => {
  const gautier = { id: 'u2', nom: 'Gautier de Bilskimir' }
  expect(decouper('@Gautier de Bilskimir tu as vu ?', [gautier])).toEqual([
    { mention: gautier },
    { texte: ' tu as vu ?' },
  ])
  expect(decouper('Sans mention', [])).toEqual([{ texte: 'Sans mention' }])
})

test('un portrait touché ajoute « @Nom » au bout, sans doubler l’espace', () => {
  expect(ajouterMention('', 'Luna')).toEqual({ texte: '@Luna ', curseur: 6 })
  expect(ajouterMention('Salut', 'Luna')).toEqual({ texte: 'Salut @Luna ', curseur: 12 })
  expect(ajouterMention('@Tom ', 'Luna')).toEqual({ texte: '@Tom @Luna ', curseur: 11 })
})
