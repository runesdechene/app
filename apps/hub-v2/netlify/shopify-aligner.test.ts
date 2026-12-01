/**
 * QUOI     — « Aligner Shopify sur le Hub » : un refus du Hub se transmet à Shopify, jamais un accord.
 */
import { afterEach, beforeEach, expect, test, vi } from 'vitest'

type Fonction = (request: Request) => Promise<Response>

// Trois fiches refusées dans le Hub ; Shopify garde 1 et 3 abonnés, 2 l'est déjà plus.
const refus = [
  { shopify_customer_id: 1, accord_nouvelles_le: '2026-12-01T20:00:00Z' },
  { shopify_customer_id: 2, accord_nouvelles_le: '2026-12-01T20:05:00Z' },
  { shopify_customer_id: 3, accord_nouvelles_le: '2026-12-01T20:10:00Z' },
]
const chezShopify = [
  { id: 1, email_marketing_consent: { state: 'subscribed' } },
  { id: 2, email_marketing_consent: { state: 'unsubscribed' } },
  { id: 3, email_marketing_consent: { state: 'subscribed' } },
]

function simuler({ refuser = [] as number[] } = {}) {
  const appels: { methode: string; url: string; corps?: { customer: { id: number; email_marketing_consent: { state: string; consent_updated_at: string } } } }[] = []
  vi.stubGlobal('fetch', vi.fn((url: string, init?: RequestInit) => {
    const methode = init?.method ?? 'GET'
    appels.push({ methode, url, corps: init?.body ? JSON.parse(init.body as string) : undefined })
    if (url.includes('/auth/v1/user')) return Promise.resolve(Response.json({ id: 'admin' }))
    if (url.includes('/rest/v1/users?select=role')) return Promise.resolve(Response.json([{ role: 'admin' }]))
    if (url.includes('/rest/v1/users?select=shopify_customer_id')) return Promise.resolve(Response.json(refus))
    if (methode === 'GET' && url.includes('/customers.json')) return Promise.resolve(Response.json({ customers: chezShopify }))
    if (methode === 'PUT') return Promise.resolve(new Response('{}', { status: refuser.some((id) => url.includes(`/customers/${String(id)}.json`)) ? 500 : 200 }))
    return Promise.resolve(new Response('{}', { status: 500 }))
  }))
  return appels
}

async function aligner(corps: object) {
  vi.resetModules()
  const { default: handler } = (await import('./functions/shopify-aligner.ts')) as { default: Fonction }
  return handler(new Request('http://localhost/f', { method: 'POST', body: JSON.stringify(corps), headers: { Authorization: 'Bearer jwt' } }))
}

const envois = (appels: ReturnType<typeof simuler>) => appels.filter((a) => a.methode === 'PUT')

beforeEach(() => {
  vi.stubEnv('VITE_SUPABASE_URL', 'http://supabase.test')
  vi.stubEnv('SUPABASE_SERVICE_ROLE_KEY', 'service')
  vi.stubEnv('SHOPIFY_ACCESS_TOKEN', 'jeton-shopify')
})
afterEach(() => {
  vi.unstubAllEnvs()
  vi.unstubAllGlobals()
})

test('sans confirmation, elle compte les clients encore abonnés chez Shopify et ne touche à rien', async () => {
  const appels = simuler()
  const r = await aligner({})
  expect(await r.json()).toEqual({ restant: 2 })
  expect(envois(appels)).toEqual([])
})

test('confirmée : seuls les clients encore abonnés sont désabonnés, à la date du refus du Hub', async () => {
  const appels = simuler()
  const r = await aligner({ confirmer: true })
  expect(await r.json()).toEqual({ traites: 2, echecs: 0, restant: 0 })
  expect(envois(appels).map((a) => [a.corps?.customer.id, a.corps?.customer.email_marketing_consent.state, a.corps?.customer.email_marketing_consent.consent_updated_at])).toEqual([
    [1, 'unsubscribed', '2026-12-01T20:00:00Z'],
    [3, 'unsubscribed', '2026-12-01T20:10:00Z'],
  ])
})

test('jamais un accord vers Shopify', async () => {
  const appels = simuler()
  await aligner({ confirmer: true })
  expect(envois(appels).every((a) => a.corps?.customer.email_marketing_consent.state === 'unsubscribed')).toBe(true)
})

test('un refus de Shopify est compté et reste à faire', async () => {
  simuler({ refuser: [3] })
  const r = await aligner({ confirmer: true })
  expect(await r.json()).toEqual({ traites: 1, echecs: 1, restant: 1 })
})

test('sans session admin, rien ne part', async () => {
  vi.stubGlobal('fetch', vi.fn(() => Promise.resolve(new Response('{}', { status: 401 }))))
  vi.resetModules()
  const { default: handler } = (await import('./functions/shopify-aligner.ts')) as { default: Fonction }
  const r = await handler(new Request('http://localhost/f', { method: 'POST', body: '{}', headers: { Authorization: 'Bearer faux' } }))
  expect(r.status).toBe(401)
})
