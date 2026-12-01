/**
 * QUOI     — ce qu'Écho comprend d'un e-mail reçu : l'expéditeur, le genre, le texte lisible, le message renvoyé.
 */
import { expect, test } from 'vitest'
import { adresseDe, adresseSure, genreDe, nomDe, remplirMessage, texteLisible } from './functions/lib/echo'

test('l’adresse et le nom se lisent dans « Nom <adresse> »', () => {
  expect(adresseDe('Camille Durand <Camille@Exemple.FR>')).toBe('camille@exemple.fr')
  expect(adresseDe('camille@exemple.fr')).toBe('camille@exemple.fr')
  expect(nomDe('"Camille Durand" <c@x.fr>')).toBe('Camille Durand')
  expect(nomDe('c@x.fr')).toBeNull()
})

test('une adresse à jokers ou à virgule ne sert jamais à chercher une fiche', () => {
  expect(adresseSure('camille_d@exemple.fr')).toBe(true)
  expect(adresseSure('a*@exemple.fr')).toBe(false)
  expect(adresseSure('a,b@exemple.fr')).toBe(false)
  expect(adresseSure('pas une adresse')).toBe(false)
})

test('une vraie réponse est une réponse', () => {
  expect(genreDe('Camille <c@x.fr>', 'Re: Loki n’est pas le frère de Thor', {})).toBe('reponse')
  expect(genreDe('c@x.fr', 'Question', { 'auto-submitted': 'no' })).toBe('reponse')
})

test.each([
  ['absence signalée par l’en-tête Auto-Submitted', 'Re: Loki', { 'auto-submitted': 'auto-replied' }, 'c@x.fr'],
  ['precedence : auto_reply', 'Re: Loki', { precedence: 'auto_reply' }, 'c@x.fr'],
  ['X-Autoreply', 'Re: Loki', { 'x-autoreply': 'yes' }, 'c@x.fr'],
  ['objet « Réponse automatique »', 'Réponse automatique : Loki', {}, 'c@x.fr'],
  ['objet « Out of office »', 'Out of office: Loki', {}, 'c@x.fr'],
  ['un serveur', 'Undelivered Mail', {}, 'MAILER-DAEMON@x.fr'],
  ['un robot no-reply', 'Bonjour', {}, 'noreply@x.fr'],
])('une absence ou un robot se range : %s', (_nom, objet, entetes, de) => {
  expect(genreDe(de, objet, entetes)).toBe('absence')
})

test('le message du mailto de désabonnement est un désabonnement, même précédé de « Re: »', () => {
  expect(genreDe('c@x.fr', 'desabonnement', {})).toBe('desabonnement')
  expect(genreDe('c@x.fr', ' Re: Desabonnement ', {})).toBe('desabonnement')
  expect(genreDe('c@x.fr', 'Je veux me désabonner de tout', {})).toBe('reponse')
})

test('le texte d’une réponse perd la citation du message d’origine', () => {
  const texte = 'Merci beaucoup !\n\nLe 1 déc. 2026 à 20:00, Uriel de Runes de Chêne a écrit :\n> Loki n’est pas…'
  expect(texteLisible(texte, null)).toBe('Merci beaucoup !')
  expect(texteLisible('Bien reçu.\n> citation', null)).toBe('Bien reçu.')
})

test('sans texte, le HTML se lit en texte', () => {
  expect(texteLisible(null, '<style>p{}</style><p>Salut&nbsp;toi</p><p>A &amp; B</p>')).toBe('Salut toi\nA & B')
})

test('le message de la première réponse porte le prénom et le lien du sondage', () => {
  const t = 'Merci {prénom} ! {questionnaire}'
  expect(remplirMessage(t, 'Camille', 'https://hub.test/q?j=1')).toBe('Merci Camille ! https://hub.test/q?j=1')
  expect(remplirMessage(t, null, 'https://hub.test/q')).toBe('Merci Explorateur ! https://hub.test/q')
})
