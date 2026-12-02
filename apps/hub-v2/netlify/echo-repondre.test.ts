/**
 * QUOI     — répondre depuis Écho : le message se range dans le fil de la personne (Re:, In-Reply-To), cite le message
 *            d'origine, et part sous l'adresse des lettres.
 */
import { describe, expect, test } from 'vitest'
import { composerReponse, objetDeReponse } from './functions/lib/echo-repondre'
import { signatureEnHtml, signatureEnTexte } from './functions/lib/echo-signature'
import { texteEnHtml } from './functions/lib/resend'

const recue = { de: 'camille@exemple.fr', nom: 'Camille Roussel', objet: 'Loki', texte: 'Merci !\nUne question.', recu_le: '2026-12-02T08:00:00Z' }

describe('objetDeReponse', () => {
  test('met « Re: » devant, sans le doubler', () => {
    expect(objetDeReponse('Loki')).toBe('Re: Loki')
    expect(objetDeReponse('Re: Loki')).toBe('Re: Loki')
    expect(objetDeReponse('RE : Loki')).toBe('RE : Loki')
  })
})

describe('composerReponse', () => {
  test('part sous l’adresse des lettres, vers la personne, dans son fil', () => {
    const m = composerReponse(recue, 'Avec plaisir.\n\nUriel', '<abc@mail.exemple.fr>')
    expect(m.to).toEqual(['camille@exemple.fr'])
    expect(m.from).toContain('@missives.runesdechene.com')
    expect(m.reply_to).toBe('uriel@missives.runesdechene.com')
    expect(m.subject).toBe('Re: Loki')
    expect(m.headers).toEqual({ 'In-Reply-To': '<abc@mail.exemple.fr>', 'References': '<abc@mail.exemple.fr>' })
  })

  test('cite le message d’origine ligne à ligne', () => {
    const m = composerReponse(recue, 'Avec plaisir.', null)
    expect(m.text.startsWith('Avec plaisir.\n\nLe ')).toBe(true)
    expect(m.text).toContain('Camille Roussel a écrit :\n> Merci !\n> Une question.')
  })

  test('sans identifiant du message, ou avec un identifiant douteux, part hors du fil plutôt que de risquer un en-tête faux', () => {
    expect(composerReponse(recue, 'x', null).headers).toEqual({})
    expect(composerReponse(recue, 'x', 'pas un id\r\nBcc: x@y.fr').headers).toEqual({})
  })
})

describe('texteEnHtml', () => {
  test('garde les retours à la ligne, échappe le HTML et met la citation à part', () => {
    const h = texteEnHtml('Salut <b>\nUriel\n\nLe 2 décembre, X a écrit :\n> ça va ?\n> merci')
    expect(h).toContain('<div>Salut &lt;b&gt;<br>Uriel<br><br>Le 2 décembre, X a écrit :</div>')
    expect(h).toContain('>ça va ?<br>merci</blockquote>')
  })
})

const signature = { actif: true, nom: 'Uriel', role: 'Fondateur de Runes de Chêne', logo: 'https://exemple.fr/logo.png', site: 'runesdechene.com', instagram: '@runesdechene' }

describe('la signature', () => {
  test('se glisse entre la réponse et la citation, en texte comme en HTML', () => {
    const m = composerReponse(recue, 'Avec plaisir.', null, signature)
    expect(m.text).toContain('Avec plaisir.\n\nUriel\nFondateur de Runes de Chêne\nrunesdechene.com · @runesdechene\n\nLe ')
    const h = m.html ?? ''
    expect(h.indexOf('<img')).toBeGreaterThan(-1)
    expect(h.indexOf('<img')).toBeLessThan(h.indexOf('a écrit'))
    // La signature n'y figure qu'une fois : la version texte n'est pas reprise dans le HTML.
    expect(h.match(/Fondateur de Runes de Chêne/g)).toHaveLength(1)
  })

  test('éteinte, ou absente, rien n’est ajouté', () => {
    expect(composerReponse(recue, 'x', null, { ...signature, actif: false }).text).not.toContain('Uriel')
    expect(composerReponse(recue, 'x', null).text).not.toContain('Fondateur')
  })

  test('échappe ce qu’on y écrit, et refuse un logo qui n’est pas en https', () => {
    const h = signatureEnHtml({ ...signature, nom: '<b>X</b>', logo: 'javascript:alert(1)' })
    expect(h).toContain('&lt;b&gt;X&lt;/b&gt;')
    expect(h).not.toContain('<img')
    expect(signatureEnTexte({ ...signature, role: '', instagram: '' })).toBe('Uriel\nrunesdechene.com')
  })
})
