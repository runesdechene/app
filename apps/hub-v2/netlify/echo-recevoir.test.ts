/**
 * QUOI     — Écho reçoit un e-mail : il le range, retire l'accord sur un désabonnement, et n'envoie le message de
 *            « première réponse » que s'il est allumé, une seule fois, jamais à une absence.
 */
import crypto from 'node:crypto'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'

type Fonction = (request: Request) => Promise<Response>
type Appel = { url: string; methode: string; corps: Record<string, unknown> | null; entetes: Record<string, string> }

const fiche = { id: 'u1', first_name: 'Camille', email_address: 'Camille@Exemple.fr', accord_nouvelles: true }

type Monde = {
  fiche?: typeof fiche | null
  dejaRepondu?: boolean
  message?: { actif: boolean; objet: string; texte: string } | null
  insertion?: 'neuve' | 'doublon' | 'refus'
  resend?: number
  /** Le statut que rend Resend quand Écho lui demande d'envoyer. */
  envoi?: number
  contenu?: { text: string | null; html: string | null; headers: Record<string, string> }
}

function simuler(monde: Monde = {}) {
  const { dejaRepondu = false, insertion = 'neuve', resend = 200, envoi = 200 } = monde
  const fichePrise = monde.fiche === undefined ? fiche : monde.fiche
  const message = monde.message === undefined ? { actif: true, objet: 'Merci pour ta réponse', texte: 'Merci {prénom} !\n{questionnaire}' } : monde.message
  const contenu = monde.contenu ?? { text: 'Super lettre, merci !', html: null, headers: {} }
  const appels: Appel[] = []
  vi.stubGlobal('fetch', vi.fn((url: string, init?: RequestInit) => {
    const brut = init?.body ? String(init.body) : null
    appels.push({ url, methode: init?.method ?? 'GET', corps: brut ? (JSON.parse(brut) as Record<string, unknown>) : null, entetes: (init?.headers ?? {}) as Record<string, string> })
    if (url.includes('api.resend.com/emails/receiving/')) return Promise.resolve(resend === 200 ? Response.json(contenu) : new Response('{}', { status: resend }))
    if (url.includes('email_address=ilike')) return Promise.resolve(Response.json(fichePrise ? [fichePrise] : []))
    if (url.includes('missive_envois?select=missive_id')) return Promise.resolve(Response.json([{ missive_id: 54, missives: { objet: 'Loki' } }]))
    if (url.includes('echo_reponses?select=id')) return Promise.resolve(Response.json(dejaRepondu ? [{ id: 'x' }] : []))
    if (url.includes('echo_reponses?on_conflict')) {
      if (insertion === 'refus') return Promise.resolve(new Response('{}', { status: 500 }))
      return Promise.resolve(Response.json(insertion === 'doublon' ? [] : [{ id: 'r1' }]))
    }
    if (url.includes('echo_messages')) return Promise.resolve(Response.json(message ? [message] : []))
    if (url.includes('api.resend.com/emails')) return Promise.resolve(envoi === 200 ? Response.json({ id: 're_auto' }) : new Response('{"message":"boom"}', { status: envoi }))
    if (url.includes('select=shopify_customer_id')) return Promise.resolve(Response.json([{ shopify_customer_id: 42 }]))
    if (url.includes('myshopify.com')) return Promise.resolve(new Response('{}', { status: 200 }))
    if (url.includes('/rest/v1/users?id=eq.u1')) return Promise.resolve(new Response(null, { status: 204 }))
    return Promise.resolve(Response.json({}))
  }))
  return appels
}

async function recevoir(donnees: object) {
  vi.resetModules()
  const { recevoir: f } = (await import('./functions/lib/echo-recevoir.ts')) as { recevoir: (e: object) => Promise<Response> }
  return f({ type: 'email.received', created_at: '2026-12-01T21:30:00Z', data: { email_id: 'rc_1', from: 'Camille <camille@exemple.fr>', to: ['uriel@missives.runesdechene.com'], subject: 'Re: Loki', ...donnees } })
}

const posts = (appels: Appel[], quoi: string) => appels.filter((a) => a.methode === 'POST' && a.url.includes(quoi))
const rangee = (appels: Appel[]) => posts(appels, 'echo_reponses?on_conflict')[0]?.corps
const envoyes = (appels: Appel[]) => appels.filter((a) => a.methode === 'POST' && a.url === 'https://api.resend.com/emails')

beforeEach(() => {
  vi.stubEnv('VITE_SUPABASE_URL', 'http://supabase.test')
  vi.stubEnv('SUPABASE_SERVICE_ROLE_KEY', 'service')
  vi.stubEnv('SHOPIFY_ACCESS_TOKEN', 'jeton-shopify')
  vi.stubEnv('MISSIVES_JETON_SECRET', 'cle-des-jetons')
  vi.stubEnv('RESEND_API_KEY', 're_cle')
})
afterEach(() => {
  vi.unstubAllEnvs()
  vi.unstubAllGlobals()
})

describe('un e-mail reçu', () => {
  test('qui n’arrive pas à l’adresse d’Écho est ignoré : rien n’est lu, rien n’est écrit', async () => {
    const appels = simuler()
    const r = await recevoir({ to: ['contact@mail.runesdechene.com'] })
    expect(r.status).toBe(200)
    expect(appels).toEqual([])
  })

  test('une réponse est rangée avec sa personne, la lettre à laquelle elle répond, son texte et son rang', async () => {
    const appels = simuler({ message: { actif: false, objet: 'x', texte: 'y' } })
    const r = await recevoir({})
    expect(r.status).toBe(200)
    expect(rangee(appels)).toMatchObject({
      resend_id: 'rc_1', user_id: 'u1', missive_id: 54, de: 'camille@exemple.fr', nom: 'Camille',
      objet: 'Re: Loki', texte: 'Super lettre, merci !', genre: 'reponse', premiere: true,
    })
    expect(envoyes(appels)).toEqual([])
  })

  test('la fiche se cherche sans tenir compte des majuscules, et sans jokers', async () => {
    const appels = simuler()
    await recevoir({ from: 'a_b@exemple.fr' })
    const recherche = appels.find((a) => a.url.includes('email_address=ilike'))
    expect(decodeURIComponent(recherche?.url ?? '')).toContain('ilike.a\\_b@exemple.fr')
  })

  test('l’e-mail se lit par l’API de réception de Resend, avec la clé', async () => {
    const appels = simuler()
    await recevoir({})
    const lecture = appels.find((a) => a.url.includes('/emails/receiving/rc_1'))
    expect(lecture?.entetes).toMatchObject({ Authorization: 'Bearer re_cle' })
  })

  test('une réponse qui ne cite pas la dernière lettre (un essai) n’y est pas rattachée', async () => {
    const appels = simuler()
    await recevoir({ subject: 'Re: Un essai d’Écho' })
    expect(rangee(appels)).toMatchObject({ user_id: 'u1', missive_id: null })
  })

  test('une personne inconnue est rangée aussi, sans fiche et sans message automatique', async () => {
    const appels = simuler({ fiche: null })
    await recevoir({})
    expect(rangee(appels)).toMatchObject({ user_id: null, missive_id: null, premiere: false })
    expect(envoyes(appels)).toEqual([])
  })

  test('Resend ne rend pas l’e-mail : 502, pour qu’il renvoie l’événement, et rien n’est rangé', async () => {
    const appels = simuler({ resend: 404 })
    expect((await recevoir({})).status).toBe(502)
    expect(rangee(appels)).toBeUndefined()
  })

  test('la base refuse de ranger : 500, pour que Resend renvoie, et rien n’est envoyé', async () => {
    const appels = simuler({ insertion: 'refus' })
    expect((await recevoir({})).status).toBe(500)
    expect(envoyes(appels)).toEqual([])
  })

  test('un doublon (événement renvoyé) ne refait rien : ni désabonnement, ni message', async () => {
    const appels = simuler({ insertion: 'doublon' })
    const r = await recevoir({})
    expect(await r.json()).toMatchObject({ doublon: true })
    expect(envoyes(appels)).toEqual([])
    expect(appels.some((a) => a.methode === 'PATCH')).toBe(false)
  })
})

describe('le message de « première réponse »', () => {
  test('éteint (son état d’origine), rien ne part', async () => {
    const appels = simuler({ message: { actif: false, objet: 'x', texte: 'y' } })
    await recevoir({})
    expect(envoyes(appels)).toEqual([])
  })

  test('allumé : un seul message part, à l’adresse de la fiche, avec le prénom, le sondage et le lien de désabonnement', async () => {
    const appels = simuler()
    await recevoir({})
    const [envoi] = envoyes(appels)
    expect(envoyes(appels)).toHaveLength(1)
    expect(envoi?.corps).toMatchObject({ to: ['Camille@Exemple.fr'], subject: 'Merci pour ta réponse', reply_to: 'uriel@missives.runesdechene.com' })
    const texte = String(envoi?.corps?.text)
    expect(texte).toContain('Merci Camille !')
    expect(texte).toMatch(/https:\/\/hub\.runesdechene\.com\/qui-es-tu\?j=/)
    expect(texte).toMatch(/Se désabonner : https:\/\/hub\.runesdechene\.com\/desabonnement\?j=/)
    expect(envoi?.entetes['Idempotency-Key']).toBe('echo-premiere-u1')
  })

  test('pas la première réponse de cette personne : rien ne part', async () => {
    const appels = simuler({ dejaRepondu: true })
    await recevoir({})
    expect(rangee(appels)).toMatchObject({ premiere: false })
    expect(envoyes(appels)).toEqual([])
  })

  test('une personne désabonnée ne reçoit rien', async () => {
    const appels = simuler({ fiche: { ...fiche, accord_nouvelles: false } })
    await recevoir({})
    expect(envoyes(appels)).toEqual([])
  })

  test('jamais à une absence ni à un robot : pas de boucle', async () => {
    const appels = simuler({ contenu: { text: 'Je suis absent', html: null, headers: { 'Auto-Submitted': 'auto-replied' } } })
    await recevoir({ subject: 'Réponse automatique : Loki' })
    expect(rangee(appels)).toMatchObject({ genre: 'absence', premiere: false })
    expect(envoyes(appels)).toEqual([])
  })

  test('jamais à une adresse de notre propre domaine', async () => {
    const appels = simuler()
    await recevoir({ from: 'uriel@missives.runesdechene.com' })
    expect(envoyes(appels)).toEqual([])
  })

  test('un envoi qui échoue ne perd pas la réponse : elle reste rangée, la réception répond 200 (rien ne se renvoie)', async () => {
    const appels = simuler({ envoi: 500 })
    const r = await recevoir({})
    expect(r.status).toBe(200)
    expect(rangee(appels)).toMatchObject({ resend_id: 'rc_1', premiere: true })
    expect(envoyes(appels)).toHaveLength(1)
  })
})

describe('le désabonnement par e-mail', () => {
  test('retire l’accord (porte « desabonnement »), jusque chez Shopify, sans message automatique', async () => {
    const appels = simuler()
    await recevoir({ subject: 'desabonnement' })
    expect(rangee(appels)).toMatchObject({ genre: 'desabonnement', premiere: false })
    const fichePatch = appels.find((a) => a.methode === 'PATCH' && a.url.includes('/rest/v1/users?id=eq.u1'))
    expect(fichePatch?.corps).toMatchObject({ accord_nouvelles: false, accord_nouvelles_porte: 'desabonnement' })
    const shopify = appels.find((a) => a.url.includes('/customers/42.json'))
    expect(shopify?.corps).toMatchObject({ customer: { email_marketing_consent: { state: 'unsubscribed' } } })
    expect(envoyes(appels)).toEqual([])
  })

  test('d’une adresse inconnue : rangé, rien d’autre', async () => {
    const appels = simuler({ fiche: null })
    await recevoir({ subject: 'desabonnement' })
    expect(rangee(appels)).toMatchObject({ genre: 'desabonnement', user_id: null })
    expect(appels.some((a) => a.methode === 'PATCH')).toBe(false)
  })
})

describe('par le webhook de Resend', () => {
  const CLE = Buffer.from('cle-du-webhook-de-resend').toString('base64')
  function signe(corps: string) {
    const id = 'msg_1'
    const horodatage = String(Math.floor(Date.now() / 1000))
    const signature = crypto.createHmac('sha256', Buffer.from(CLE, 'base64')).update(`${id}.${horodatage}.${corps}`).digest('base64')
    return new Request('http://localhost/fonction', { method: 'POST', body: corps, headers: { 'svix-id': id, 'svix-timestamp': horodatage, 'svix-signature': `v1,${signature}` } })
  }

  test('« email.received » arrive jusqu’à Écho, avant le tri des envois de lettres', async () => {
    vi.stubEnv('RESEND_WEBHOOK_SECRET', `whsec_${CLE}`)
    const appels = simuler({ message: { actif: false, objet: 'x', texte: 'y' } })
    vi.resetModules()
    const { default: handler } = (await import('./functions/resend-webhook.ts')) as { default: Fonction }
    const corps = JSON.stringify({ type: 'email.received', created_at: '2026-12-01T21:30:00Z', data: { email_id: 'rc_1', from: 'Camille <camille@exemple.fr>', to: ['uriel@missives.runesdechene.com'], subject: 'Re: Loki' } })
    const r = await handler(signe(corps))
    expect(r.status).toBe(200)
    expect(rangee(appels)).toMatchObject({ resend_id: 'rc_1', genre: 'reponse' })
  })
})
