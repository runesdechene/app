/**
 * QUOI     — Les liens de la boutique et de l'appli portent l'origine de la lettre ; ceux du Hub restent intacts.
 */
import { expect, test } from 'vitest'
import { marquerLesLiens } from './functions/lib/missive'

const ORIGINE = 'utm_source=lettre&amp;utm_medium=email&amp;utm_campaign=lettre-7'

test('un lien de la boutique reçoit son origine', () => {
  expect(marquerLesLiens('<a href="https://runesdechene.com">', 'lettre-7', '&amp;')).toBe(`<a href="https://runesdechene.com?${ORIGINE}">`)
})

test('un lien qui a déjà une requête la prolonge, un ancrage reste à la fin', () => {
  expect(marquerLesLiens('https://runesdechene.com/products/loki?variant=1#avis', 'lettre-7', '&')).toBe(
    'https://runesdechene.com/products/loki?variant=1&utm_source=lettre&utm_medium=email&utm_campaign=lettre-7#avis',
  )
})

test("l'appli est marquée, le Hub ne l'est pas", () => {
  const hub = '<a href="https://hub.runesdechene.com/desabonnement?j=abc"><img src="https://hub.runesdechene.com/lettre-images/a.jpg">'
  expect(marquerLesLiens(hub, 'lettre-7', '&amp;')).toBe(hub)
  expect(marquerLesLiens('https://app.runesdechene.com', 'lettre-7', '&')).toContain('utm_campaign=lettre-7')
})

test('le texte brut garde un lien entre crochets lisible', () => {
  expect(marquerLesLiens('Voir [https://runesdechene.com/pages/dates]', 'lettre-7', '&')).toBe(
    'Voir [https://runesdechene.com/pages/dates?utm_source=lettre&utm_medium=email&utm_campaign=lettre-7]',
  )
})
