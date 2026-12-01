/**
 * QUOI     — les Missives du Hub ont déménagé dans Écho : les anciennes adresses mènent aux nouvelles.
 * POURQUOI — un favori ou un lien de l'ancien menu ne doit jamais tomber sur l'accueil.
 */
import { createMemoryRouter } from 'react-router'
import { expect, test, vi } from 'vitest'
import { routes } from './router'

vi.mock('@/shared/supabase/client', () => ({ supabase: { auth: {}, rpc: vi.fn() } }))

async function ouvrir(adresse: string): Promise<string> {
  const router = createMemoryRouter(routes, { initialEntries: [adresse] })
  await vi.waitFor(() => { expect(router.state.initialized).toBe(true) })
  const arrivee = router.state.location.pathname
  router.dispose()
  return arrivee
}

test.each([
  ['/missives/envois', '/echo/lettres'],
  ['/missives/ecrire', '/echo/nouvelle'],
  ['/missives/ecrire/7', '/echo/ecrire/7'],
  ['/missives/listes', '/echo/listes'],
  ['/missives/automatisations', '/echo/automatiques'],
  ['/missives/qui-sont-ils', '/echo/qui-sont-ils'],
])('l’ancienne adresse %s mène à %s', async (ancienne, nouvelle) => {
  expect(await ouvrir(ancienne)).toBe(nouvelle)
})
