/**
 * QUOI     — « Supprimer le compte » : Shopify d'abord, le Hub ensuite. Un refus de l'un n'abîme pas l'autre.
 */
import { afterEach, beforeEach, expect, test, vi } from 'vitest'

type Fonction = (request: Request) => Promise<Response>

const bilanLibre = { bloque: [], connexion: false, shopify: 42 }

function simuler({ bilan = bilanLibre as object, shopify = 200, base = 204 } = {}) {
  const appels: string[] = []
  vi.stubGlobal('fetch', vi.fn((url: string, init?: RequestInit) => {
    appels.push(`${init?.method ?? 'GET'} ${url}`)
    if (url.includes('/auth/v1/user')) return Promise.resolve(Response.json({ id: 'admin' }))
    if (url.includes('/rest/v1/users?select=role')) return Promise.resolve(Response.json([{ role: 'admin' }]))
    if (url.includes('/rpc/bilan_suppression_compte')) return Promise.resolve(Response.json(bilan))
    if (url.includes('myshopify.com')) return Promise.resolve(new Response('{}', { status: shopify }))
    if (url.includes('/rpc/supprimer_compte_du_hub')) return Promise.resolve(new Response(null, { status: base }))
    return Promise.resolve(new Response('{}', { status: 500 }))
  }))
  return appels
}

async function supprimer(corps: object) {
  vi.resetModules()
  const { default: handler } = (await import('./functions/compte-supprimer.ts')) as { default: Fonction }
  return handler(new Request('http://localhost/f', { method: 'POST', body: JSON.stringify(corps), headers: { Authorization: 'Bearer jwt' } }))
}

const touche = (appels: string[], quoi: string) => appels.some((a) => a.includes(quoi))

beforeEach(() => {
  vi.stubEnv('VITE_SUPABASE_URL', 'http://supabase.test')
  vi.stubEnv('SUPABASE_SERVICE_ROLE_KEY', 'service')
  vi.stubEnv('SHOPIFY_ACCESS_TOKEN', 'jeton-shopify')
})
afterEach(() => {
  vi.unstubAllEnvs()
  vi.unstubAllGlobals()
})

test('sans confirmation, elle rend le bilan et ne supprime rien', async () => {
  const appels = simuler()
  const r = await supprimer({ id: 'u1' })
  expect(await r.json()).toEqual(bilanLibre)
  expect(touche(appels, 'myshopify.com')).toBe(false)
  expect(touche(appels, 'supprimer_compte_du_hub')).toBe(false)
})

test('un compte protégé ne se supprime nulle part', async () => {
  const appels = simuler({ bilan: { bloque: ['des Fragments'], connexion: false, shopify: 42 } })
  const r = await supprimer({ id: 'u1', confirmer: true })
  expect(r.status).toBe(409)
  expect(touche(appels, 'myshopify.com')).toBe(false)
  expect(touche(appels, 'supprimer_compte_du_hub')).toBe(false)
})

test('confirmée : Shopify d’abord, le Hub ensuite', async () => {
  const appels = simuler()
  const r = await supprimer({ id: 'u1', confirmer: true })
  expect(r.status).toBe(200)
  const boutique = appels.findIndex((a) => a === 'DELETE https://runes-de-chene.myshopify.com/admin/api/2026-01/customers/42.json')
  const hub = appels.findIndex((a) => a.includes('supprimer_compte_du_hub'))
  expect(boutique).toBeGreaterThan(-1)
  expect(hub).toBeGreaterThan(boutique)
})

test.each([[422], [403], [500]])('Shopify refuse (HTTP %i) : le Hub garde la fiche', async (statut) => {
  const appels = simuler({ shopify: statut })
  const r = await supprimer({ id: 'u1', confirmer: true })
  expect(r.status).toBe(409)
  expect(touche(appels, 'supprimer_compte_du_hub')).toBe(false)
})

test('déjà absent de Shopify, ou jamais relié : le Hub est supprimé', async () => {
  let appels = simuler({ shopify: 404 })
  expect((await supprimer({ id: 'u1', confirmer: true })).status).toBe(200)
  expect(touche(appels, 'supprimer_compte_du_hub')).toBe(true)
  appels = simuler({ bilan: { bloque: [], connexion: false, shopify: null } })
  expect((await supprimer({ id: 'u1', confirmer: true })).status).toBe(200)
  expect(touche(appels, 'myshopify.com')).toBe(false)
})

test('le Hub échoue après Shopify : le message le dit', async () => {
  simuler({ base: 400 })
  const r = await supprimer({ id: 'u1', confirmer: true })
  expect(r.status).toBe(500)
  expect(((await r.json()) as { error: string }).error).toContain('Supprimé chez Shopify, mais pas dans le Hub')
})
