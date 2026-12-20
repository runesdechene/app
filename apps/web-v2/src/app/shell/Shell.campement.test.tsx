/**
 * QUOI     — la coquille et le Campement : pendant l'essai, au téléphone, le camp est l'accueil
 *            (barre, « + », goutte du Registre) ; sur PC, un mode à côté de la carte.
 * POURQUOI — mêmes réglages que Shell.test.tsx, qui dépassait les 400 lignes.
 */
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { act, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { beforeEach, vi } from 'vitest'
import { routes } from '../router'

vi.mock('../access/useV2Access', () => ({
  useV2Access: () => ({
    state: { status: 'ready', hasSession: true, hasAccess: true },
    retry: () => undefined,
  }),
}))

// L'Accueil lit la base : un lieu ajouté, « La loutre », suffit à le reconnaître.
vi.mock('@/features/accueil/api/accueil', () => ({
  fetchBanniere: () => Promise.resolve(null),
  fetchPresDeMoi: () => Promise.resolve([]),
  fetchGrandsExplorateurs: () => Promise.resolve({ tete: [], moi: null, dixieme: null }),
  fetchAjoutes: () =>
    Promise.resolve([
      {
        id: 'l1',
        nom: 'La loutre',
        imageUrl: null,
        latitude: null,
        longitude: null,
        categorie: null,
        auteur: { nom: 'Luna', avatarUrl: null },
      },
    ]),
  fetchChemins: () => Promise.resolve([]),
  saluer: () => Promise.resolve({ saluts: 0, salue: false }),
}))

// Les Murmures : personne n'attend de réponse, sauf là où un test le dit.
const murmures = vi.hoisted(() => ({
  fetchFils: vi.fn<() => Promise<{ nonLus: number }[]>>(),
  ecouterMurmures: () => () => undefined,
}))
vi.mock('@/features/messages/api/murmures', () => murmures)
// La communauté : rien de raté, sauf là où un test le dit.
const registre = vi.hoisted(() => ({
  fetchRegistreNonLus:
    vi.fn<() => Promise<{ messages: number; mentions: number; canaux: Record<string, number> }>>(),
  ecouterRegistre: () => () => undefined,
  fetchRegistre: () => Promise.resolve([]),
  marquerRegistreLu: () => Promise.resolve(),
  fetchPassages: () => Promise.resolve([]),
  ecrire: () => Promise.resolve(),
  chercherExplorateurs: () => Promise.resolve([]),
  fetchCanalDuCamp: () => Promise.resolve(false),
}))
vi.mock('@/features/messages/api/registre', () => registre)
vi.mock('@/features/enigmes/api/mesEnigmes', () => ({
  fetchMesEnigmes: () => Promise.resolve({ resolues: 137, total: 451, cultures: [] }),
  fetchMaCulture: () => Promise.reject(new Error('pas dans ce test')),
}))
vi.mock('@/features/titres/api/mesTitres', () => ({
  fetchMesTitres: () =>
    Promise.resolve({ obtenus: 0, total: 0, chemins: [], cultures: [], polymathe: null }),
}))
// Téléphone par défaut ; un test passe sur PC avec `ecran.pc = true`.
const ecran = vi.hoisted(() => ({ pc: false }))
vi.mock('@/shared/hooks/useSurOrdinateur', () => ({ useSurOrdinateur: () => ecran.pc }))
const moi = vi.hoisted(() => ({ fetchMoi: vi.fn() }))
vi.mock('@/shared/supabase/moi', () => moi)
const son = vi.hoisted(() => ({ debloquerSon: vi.fn(), sonDebloque: () => false, biper: vi.fn() }))
vi.mock('@/shared/lib/son', () => son)

beforeEach(() => {
  ecran.pc = false
  moi.fetchMoi.mockResolvedValue({ id: 'j', admin: false, essaiDuCamp: false })
  murmures.fetchFils.mockResolvedValue([])
  registre.fetchRegistreNonLus.mockResolvedValue({ messages: 0, mentions: 0, canaux: {} })
})

function renderAt(path: string | string[]) {
  const entrees = typeof path === 'string' ? [path] : path
  const router = createMemoryRouter(routes, {
    initialEntries: entrees,
    initialIndex: entrees.length - 1,
  })
  render(
    <QueryClientProvider client={new QueryClient()}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  )
  return router
}

test('au téléphone, pendant l’essai : Campement, Carte, « + », Codex, Compte (Uriel, 20/12)', async () => {
  moi.fetchMoi.mockResolvedValue({ id: 'u', admin: false, essaiDuCamp: true })
  renderAt('/codex')
  const barre = await screen.findByRole('navigation', { name: 'Navigation principale' })
  await within(barre).findByRole('button', { name: 'Campement' })
  const noms = within(barre)
    .getAllByRole('button')
    .map((b) => b.getAttribute('aria-label') ?? b.textContent)
  expect(noms).toEqual(['Campement', 'Carte', 'Partager une découverte', 'Codex', 'Compte'])
})

test('pendant l’essai, le « + » de la barre ouvre « Partager une découverte »', async () => {
  moi.fetchMoi.mockResolvedValue({ id: 'u', admin: false, essaiDuCamp: true })
  const router = renderAt('/codex')
  await userEvent.click(await screen.findByRole('button', { name: 'Partager une découverte' }))
  expect(router.state.location.pathname).toBe('/codex/decouverte')
  await userEvent.click(await screen.findByRole('button', { name: /Un lieu/ }))
  expect(router.state.location.pathname).toBe('/codex/ajouter')
})

test('pendant l’essai, au téléphone, l’Accueil mène au camp ; ce qui s’ouvre dessus reste', async () => {
  moi.fetchMoi.mockResolvedValue({ id: 'u', admin: false, essaiDuCamp: true })
  const router = renderAt('/')
  await vi.waitFor(() => {
    expect(router.state.location.pathname).toBe('/campement')
  })
  await act(async () => {
    await router.navigate('/accueil/classement')
  })
  expect(router.state.location.pathname).toBe('/accueil/classement')
})

test('au camp, la goutte ouvre le Registre et porte les non-lus pour moi', async () => {
  moi.fetchMoi.mockResolvedValue({ id: 'u', admin: false, essaiDuCamp: true })
  registre.fetchRegistreNonLus.mockResolvedValue({ messages: 4, mentions: 2, canaux: {} })
  const router = renderAt('/campement')
  const goutte = await screen.findByRole('button', { name: 'Ouvrir le Registre' })
  expect(await within(goutte).findByRole('img', { name: '2 non lus' })).toBeInTheDocument()
  await userEvent.click(goutte)
  expect(router.state.location.search).toBe('?tchat=campement')
})

test('sur PC, le segment Campement est fermé : grisé, sans clic, sous « Bientôt » (Uriel, 02/12)', async () => {
  ecran.pc = true
  const router = renderAt('/codex')
  const campement = await screen.findByRole('button', { name: /Campement/ })
  expect(campement).toBeDisabled()
  expect(within(campement).getByText('Bientôt')).toBeInTheDocument()
  expect(modeCarte()).toHaveAttribute('aria-pressed', 'true')
  await userEvent.click(campement)
  expect(router.state.location.pathname).toBe('/codex')
})

test('sur PC, /campement mène à la carte : le Campement n’a pas d’écran (Uriel, 02/12)', async () => {
  ecran.pc = true
  const router = renderAt('/campement')
  await screen.findByRole('group', { name: 'Mode' })
  expect(router.state.location.pathname).toBe('/carte')
})

test('sur PC, une testeuse, sans être admin, ouvre le Campement dans le tiroir (Uriel, 15/12)', async () => {
  ecran.pc = true
  moi.fetchMoi.mockResolvedValue({ id: 'u', admin: false, essaiDuCamp: true })
  const router = renderAt('/codex')
  const campement = await screen.findByRole('button', { name: 'Campement' })
  await vi.waitFor(() => {
    expect(campement).toBeEnabled()
  })
  await userEvent.click(campement)
  expect(router.state.location.pathname).toBe('/campement')
  expect(campement).toHaveAttribute('aria-pressed', 'true')
})

// Le bouton « Carte » du sélecteur de mode (PC) : la barre en a un autre, caché sur PC.
function modeCarte() {
  return within(screen.getByRole('group', { name: 'Mode' })).getByRole('button', { name: 'Carte' })
}
