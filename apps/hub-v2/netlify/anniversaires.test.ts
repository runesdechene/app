/**
 * QUOI     — les codes d'anniversaire : un code Shopify par personne du jour, noté puis inscrit ; un refus de
 *            Shopify laisse la personne hors de la suite (pas d'e-mail sans code).
 */
import { afterEach, beforeEach, expect, test, vi } from 'vitest'

type Fonction = () => Promise<Response>

function simuler(personnes: string[], refuse: string[] = []) {
  const notes: { p_user: string; p_code: string; p_shopify: string }[] = []
  const envoyes: { code: string; customerGets: unknown; usageLimit: number }[] = []
  let n = 0
  vi.stubGlobal('fetch', vi.fn((url: string, init?: RequestInit) => {
    const corps = init?.body ? JSON.parse(String(init.body)) : null
    if (url.endsWith('/rpc/anniversaires_a_coder')) return Promise.resolve(Response.json(personnes))
    if (url.includes('myshopify.com')) {
      const d = corps.variables.d
      envoyes.push(d)
      n += 1
      const refus = refuse.includes(personnes[n - 1] ?? '')
      return Promise.resolve(Response.json({ data: { discountCodeBasicCreate: refus
        ? { codeDiscountNode: null, userErrors: [{ message: 'Code must be unique' }] }
        : { codeDiscountNode: { id: `gid://shopify/DiscountCodeNode/${String(n)}` }, userErrors: [] } } }))
    }
    if (url.endsWith('/rpc/anniversaire_noter')) {
      notes.push(corps)
      return Promise.resolve(new Response(null, { status: 204 }))
    }
    return Promise.resolve(new Response('{}', { status: 500 }))
  }))
  return { notes, envoyes }
}

async function lancer() {
  vi.resetModules()
  const { default: handler } = (await import('./functions/anniversaires.ts')) as { default: Fonction }
  return handler()
}

beforeEach(() => {
  vi.stubEnv('VITE_SUPABASE_URL', 'http://supabase.test')
  vi.stubEnv('SUPABASE_SERVICE_ROLE_KEY', 'service')
  vi.stubEnv('SHOPIFY_ACCESS_TOKEN', 'jeton-shopify')
})
afterEach(() => {
  vi.unstubAllEnvs()
  vi.unstubAllGlobals()
})

test('un code unique de 15 %, à usage unique, par personne du jour, puis noté', async () => {
  const { notes, envoyes } = simuler(['u1', 'u2'])
  expect((await lancer()).status).toBe(204)
  expect(envoyes.map((e) => e.code)).toHaveLength(2)
  expect(envoyes[0]?.code).toMatch(/^ANNIV-[A-HJKMNP-Z2-9]{6}$/)
  expect(envoyes[0]?.code).not.toBe(envoyes[1]?.code)
  expect(envoyes[0]?.customerGets).toEqual({ value: { percentage: 0.15 }, items: { all: true } })
  expect(envoyes[0]?.usageLimit).toBe(1)
  expect(notes.map((n) => n.p_user)).toEqual(['u1', 'u2'])
  expect(notes[0]?.p_code).toBe(envoyes[0]?.code)
})

test('Shopify refuse : la personne n’est pas notée, donc pas d’e-mail ; les autres passent', async () => {
  const { notes } = simuler(['u1', 'u2'], ['u1'])
  expect((await lancer()).status).toBe(204)
  expect(notes.map((n) => n.p_user)).toEqual(['u2'])
})

test('sans jeton Shopify, rien ne se crée', async () => {
  vi.stubEnv('SHOPIFY_ACCESS_TOKEN', '')
  const { notes } = simuler(['u1'])
  expect((await lancer()).status).toBe(500)
  expect(notes).toEqual([])
})
