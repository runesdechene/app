/**
 * QUOI     — le parcours d'entrée, de bout en bout : lire le Préambule, recevoir un code, entrer,
 *            signer la Charte au doigt maintenu, se nommer, être accueilli. Le compte qui l'a déjà
 *            signée ne la revoit jamais ; le client connu qui ne l'a pas signée la signe, connecté.
 * ATTENTION — jsdom n'anime pas : la fin du remplissage du cercle est simulée (`animationEnd`).
 */
import type { Calendrier } from '@runes/calendrier'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { beforeEach, expect, test, vi } from 'vitest'
import { retenirLieu } from '@/shared/lib/apresEntree'
import { Onboarding } from './Onboarding'

const api = vi.hoisted(() => ({
  envoyerCode: vi.fn(),
  verifierCode: vi.fn(),
  reclamerFragments: vi.fn(),
  signerCharte: vi.fn(),
  donnerAccordNouvelles: vi.fn(),
  nommer: vi.fn(),
  changerAvatar: vi.fn(),
  fetchEntree: vi.fn(),
}))
vi.mock('../api/entree', () => api)
vi.mock('@/shared/supabase/nouvelles', () => ({
  donnerAccordNouvelles: api.donnerAccordNouvelles,
}))

const conditions = vi.hoisted(() => ({
  mesConditions: vi.fn(() => Promise.resolve(null)),
  accepterConditions: vi.fn(() => Promise.resolve()),
}))
vi.mock('@/shared/supabase/conditions', () => conditions)

const calendrier = vi.hoisted(() => ({
  lireCalendrier: vi.fn((): Promise<Calendrier> => Promise.resolve('chretien')),
  reglerCalendrier: vi.fn<(c: string) => Promise<void>>(() => Promise.resolve()),
}))
vi.mock('@/shared/lib/calendrierDuCompte', () => calendrier)

beforeEach(() => {
  api.envoyerCode.mockResolvedValue(undefined)
  api.verifierCode.mockResolvedValue('u9')
  api.reclamerFragments.mockResolvedValue(2)
  api.signerCharte.mockResolvedValue(undefined)
  api.donnerAccordNouvelles.mockResolvedValue(undefined)
  api.nommer.mockResolvedValue(undefined)
  api.changerAvatar.mockResolvedValue('https://exemple.fr/avatar.webp')
  api.fetchEntree.mockResolvedValue({ nom: null, numero: 4979, fragments: 2, charteSignee: true })
})

// On entre par la vitrine : « Commencer mon périple » mène au Préambule, « Se connecter » à l'e-mail.
function monter(depart: string) {
  const router = createMemoryRouter(
    [
      { path: '/bienvenue/:etape', element: <Onboarding /> },
      { path: '*', element: <p>la carte</p> },
    ],
    { initialEntries: [depart] },
  )
  render(
    <QueryClientProvider client={new QueryClient()}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  )
  return router
}

// Signer, c'est cocher l'accord aux conditions puis tenir le cercle (11/10).
async function signerLaCharte() {
  fireEvent.click(await screen.findByRole('checkbox', { name: /J’accepte les conditions/ }))
  const cercle = await screen.findByRole('button', { name: /Signer la Charte/ })
  fireEvent.pointerDown(cercle)
  const remplissage = cercle.querySelector('circle:last-of-type')
  if (remplissage) fireEvent.animationEnd(remplissage)
}

test('du Préambule à la bienvenue : l’e-mail, le code, puis la Charte', async () => {
  api.fetchEntree.mockResolvedValue({ nom: null, numero: 4979, fragments: 2, charteSignee: false })
  const router = monter('/bienvenue/preambule')
  await userEvent.click(await screen.findByRole('button', { name: /Suivant/ }))
  expect(router.state.location.pathname).toBe('/bienvenue/email')

  await userEvent.type(screen.getByLabelText('Ton e-mail'), 'claire@exemple.fr')
  await userEvent.click(screen.getByRole('button', { name: 'Recevoir mon code' }))
  expect(api.envoyerCode).toHaveBeenCalledWith('claire@exemple.fr')
  expect(await screen.findByText('claire@exemple.fr')).toBeInTheDocument()

  await userEvent.type(screen.getByLabelText('Ton code'), '481205')
  expect(api.verifierCode).toHaveBeenCalledWith('claire@exemple.fr', '481205')
  expect(await screen.findByRole('heading', { name: 'La Charte' })).toBeInTheDocument()
  expect(api.signerCharte).not.toHaveBeenCalled()

  api.fetchEntree.mockResolvedValue({ nom: null, numero: 4979, fragments: 2, charteSignee: true })
  await signerLaCharte()
  expect(api.signerCharte).toHaveBeenCalled()
  await waitFor(() => {
    expect(conditions.accepterConditions).toHaveBeenCalledWith('2026-10-11')
  })
  // La case des nouvelles n'est pas cochée par défaut : aucun accord ne part.
  expect(api.donnerAccordNouvelles).not.toHaveBeenCalled()
  expect(await screen.findByRole('heading', { name: 'Comment on t’appelle ?' })).toBeInTheDocument()
  expect(screen.getByText('Deux Fragments t’attendent')).toBeInTheDocument()

  api.fetchEntree.mockResolvedValue({
    nom: 'Claire M.',
    numero: 4979,
    fragments: 2,
    charteSignee: true,
  })
  await userEvent.type(screen.getByLabelText('Ton nom'), 'Claire M.')
  await userEvent.click(screen.getByRole('button', { name: /Suivant/ }))
  expect(api.nommer).toHaveBeenCalledWith('Claire M.')
  expect(await screen.findByRole('heading', { name: 'Montre-toi aux autres' })).toBeInTheDocument()
  await userEvent.click(screen.getByRole('button', { name: 'Plus tard' }))
  expect(api.changerAvatar).not.toHaveBeenCalled()
  expect(await screen.findByRole('heading', { name: 'Quel calendrier ?' })).toBeInTheDocument()
  expect(screen.getByRole('radio', { name: /Chrétien/ })).toBeChecked()
  await userEvent.click(screen.getByRole('radio', { name: /Moderne/ }))
  await userEvent.click(screen.getByRole('button', { name: /Suivant/ }))
  await waitFor(() => {
    expect(calendrier.reglerCalendrier.mock.calls[0]?.[0]).toBe('moderne')
  })
  expect(await screen.findByText('Claire M.')).toBeInTheDocument()
  expect(screen.getByText(/Explorateur n°/)).toHaveTextContent('Explorateur n° 4 979')
  expect(screen.getByRole('button', { name: 'Voir mes deux Fragments' })).toBeInTheDocument()
})

test('la photo choisie s’enregistre, puis la bienvenue la montre', async () => {
  api.fetchEntree.mockResolvedValue({
    nom: 'Gautier',
    numero: 5012,
    fragments: 0,
    charteSignee: true,
    avatar: null,
  })
  URL.createObjectURL = vi.fn(() => 'blob:apercu')
  URL.revokeObjectURL = vi.fn()
  const router = monter('/bienvenue/photo')
  expect(await screen.findByRole('img', { name: 'Gautier' })).not.toHaveAttribute('src')
  expect(screen.getByRole('button', { name: /Suivant/ })).toBeDisabled()

  const photo = new File(['x'], 'moi.jpg', { type: 'image/jpeg' })
  await userEvent.upload(screen.getByLabelText('Choisir une photo'), photo)
  expect(screen.getByRole('img', { name: 'Gautier' })).toHaveAttribute('src', 'blob:apercu')

  api.fetchEntree.mockResolvedValue({
    nom: 'Gautier',
    numero: 5012,
    fragments: 0,
    charteSignee: true,
    avatar: 'https://exemple.fr/avatar.webp',
  })
  await userEvent.click(screen.getByRole('button', { name: /Suivant/ }))
  expect(api.changerAvatar).toHaveBeenCalledWith(photo)
  expect(await screen.findByRole('heading', { name: 'Quel calendrier ?' })).toBeInTheDocument()

  await router.navigate('/bienvenue/fin')
  expect(await screen.findByRole('img', { name: 'Gautier' })).toHaveAttribute(
    'src',
    'https://exemple.fr/avatar.webp',
  )
})

test('une photo refusée le dit, et on reste sur l’écran', async () => {
  api.changerAvatar.mockRejectedValueOnce(new Error('refusé'))
  api.fetchEntree.mockResolvedValue({
    nom: 'Gautier',
    numero: 5012,
    fragments: 0,
    charteSignee: true,
    avatar: null,
  })
  URL.createObjectURL = vi.fn(() => 'blob:apercu')
  URL.revokeObjectURL = vi.fn()
  monter('/bienvenue/photo')
  await userEvent.upload(
    await screen.findByLabelText('Choisir une photo'),
    new File(['x'], 'moi.jpg', { type: 'image/jpeg' }),
  )
  await userEvent.click(screen.getByRole('button', { name: /Suivant/ }))
  expect(await screen.findByRole('alert')).toHaveTextContent('n’a pas pu être envoyée')
  expect(screen.getByRole('heading', { name: 'Montre-toi aux autres' })).toBeInTheDocument()
})

test('un client connu se connecte sans avoir signé : il signe, connecté, puis entre', async () => {
  api.fetchEntree.mockResolvedValue({ nom: 'Luna', numero: 812, fragments: 0, charteSignee: false })
  const router = monter('/bienvenue/email')
  await userEvent.type(await screen.findByLabelText('Ton e-mail'), 'luna@exemple.fr')
  await userEvent.click(screen.getByRole('button', { name: 'Recevoir mon code' }))
  await userEvent.type(await screen.findByLabelText('Ton code'), '123456')
  expect(await screen.findByRole('heading', { name: 'La Charte' })).toBeInTheDocument()
  expect(api.signerCharte).not.toHaveBeenCalled()

  api.fetchEntree.mockResolvedValue({ nom: 'Luna', numero: 812, fragments: 0, charteSignee: true })
  await signerLaCharte()
  expect(api.signerCharte).toHaveBeenCalled()
  await screen.findByText('Luna')
  expect(router.state.location.pathname).toBe('/bienvenue/fin')
})

test('un compte qui a déjà signé, entré par « Commencer mon périple », ne la resigne pas', async () => {
  api.fetchEntree.mockResolvedValue({ nom: 'Uriel', numero: 2, fragments: 0, charteSignee: true })
  const router = monter('/bienvenue/preambule')
  await userEvent.click(await screen.findByRole('button', { name: /Suivant/ }))
  await userEvent.type(await screen.findByLabelText('Ton e-mail'), 'uriel@exemple.fr')
  await userEvent.click(screen.getByRole('button', { name: 'Recevoir mon code' }))
  await userEvent.type(await screen.findByLabelText('Ton code'), '123456')
  await screen.findByText('Uriel')
  expect(router.state.location.pathname).toBe('/bienvenue/fin')
  expect(api.signerCharte).not.toHaveBeenCalled()
})

test('la Charte sans être connecté renvoie à l’e-mail', async () => {
  const router = monter('/bienvenue/charte')
  expect(await screen.findByLabelText('Ton e-mail')).toBeInTheDocument()
  expect(router.state.location.pathname).toBe('/bienvenue/email')
})

test('un code refusé le dit', async () => {
  api.verifierCode.mockRejectedValue(new Error('Token has expired or is invalid'))
  monter('/bienvenue/email')
  await userEvent.type(await screen.findByLabelText('Ton e-mail'), 'luna@exemple.fr')
  await userEvent.click(screen.getByRole('button', { name: 'Recevoir mon code' }))
  await userEvent.type(await screen.findByLabelText('Ton code'), '000000')
  expect(await screen.findByRole('alert')).toHaveTextContent('Ce code ne marche pas')
})

test('venu d’un lieu de la vitrine, « Ouvrir la carte » ouvre ce lieu', async () => {
  retenirLieu('d1')
  const router = monter('/bienvenue/fin')
  await userEvent.click(await screen.findByRole('button', { name: 'Ouvrir la carte' }))
  expect(router.state.location.pathname).toBe('/carte/lieu/d1')
})

test('un calendrier refusé par la base le dit, et on reste sur l’écran', async () => {
  calendrier.reglerCalendrier.mockRejectedValueOnce(new Error('refusé'))
  monter('/bienvenue/calendrier')
  await userEvent.click(await screen.findByRole('button', { name: /Suivant/ }))
  expect(await screen.findByRole('alert')).toHaveTextContent('n’a pas pu être enregistré')
  expect(screen.getByRole('heading', { name: 'Quel calendrier ?' })).toBeInTheDocument()
})

test('un calendrier déjà enregistré est celui qui est coché, et Suivant le garde', async () => {
  calendrier.lireCalendrier.mockResolvedValueOnce('rome')
  monter('/bienvenue/calendrier')
  await waitFor(() => {
    expect(screen.getByRole('radio', { name: /Fondation de Rome/ })).toBeChecked()
  })
  await userEvent.click(screen.getByRole('button', { name: /Suivant/ }))
  await waitFor(() => {
    expect(calendrier.reglerCalendrier.mock.calls[0]?.[0]).toBe('rome')
  })
})

test('la case des nouvelles, cochée en signant, donne l’accord', async () => {
  api.fetchEntree.mockResolvedValue({ nom: null, numero: 4979, fragments: 0, charteSignee: false })
  monter('/bienvenue/email')
  await userEvent.type(screen.getByLabelText('Ton e-mail'), 'claire@exemple.fr')
  await userEvent.click(screen.getByRole('button', { name: 'Recevoir mon code' }))
  await userEvent.type(await screen.findByLabelText('Ton code'), '481205')
  expect(await screen.findByRole('heading', { name: 'La Charte' })).toBeInTheDocument()

  const nouvelles = screen.getByRole('checkbox', { name: /nouvelles de Runes de Chêne/ })
  expect(nouvelles).not.toBeChecked()
  fireEvent.click(nouvelles)
  await signerLaCharte()
  await waitFor(() => {
    expect(api.donnerAccordNouvelles).toHaveBeenCalled()
  })
})
