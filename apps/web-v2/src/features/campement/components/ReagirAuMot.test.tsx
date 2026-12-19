/**
 * QUOI     — la feuille d'un mot : qui y a réagi et son émotion ; la réponse part au Registre (et
 *            l'ouvre), ou en murmure ; sur son propre mot, pas de gestes.
 */
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test, vi } from 'vitest'
import type { AuFeu } from '../api/lireCamp'
import { ReagirAuMot } from './ReagirAuMot'

const api = vi.hoisted(() => ({
  fetchCamp: vi.fn(),
  reagirAuFait: vi.fn(),
  poserMot: vi.fn(),
  retirerMot: vi.fn(),
  reagirAuMot: vi.fn(() => Promise.resolve()),
  repondreAuMot: vi.fn(() => Promise.resolve()),
  repondreAuRegistre: vi.fn(() => Promise.resolve()),
}))
vi.mock('../api/camp', () => api)

const LUNA: AuFeu = {
  id: 'luna',
  nom: 'Luna',
  avatar: null,
  vuA: null,
  enLigne: true,
  recit: null,
  recitTitre: null,
  recitSondage: false,
  mot: 'lit « La Guerre des Gaules »',
  motVoix: null,
  reactions: [
    { qui: 'tom', nom: 'Tom', avatar: null, emotion: 'emerveille', note: 'César !', moi: false },
  ],
  emotions: { compte: { emerveille: 1 }, mienne: null },
  reponses: 0,
}

const fermer = vi.fn()
const auRegistre = vi.fn()

function ouvrir(au: AuFeu, aMoi = false) {
  render(
    <QueryClientProvider client={new QueryClient()}>
      <ReagirAuMot au={au} aMoi={aMoi} onFermer={fermer} onAuRegistre={auRegistre} />
    </QueryClientProvider>,
  )
}

test('le mot, et qui y a réagi avec son émotion', () => {
  ouvrir(LUNA)
  expect(screen.getByText('lit « La Guerre des Gaules »')).toBeInTheDocument()
  expect(screen.getByText(/César !/)).toBeInTheDocument()
  expect(screen.getByText('🤩')).toBeInTheDocument()
  // L'émotion se donne sous le mot, sa pastille : pas ici.
  expect(screen.queryByRole('button', { name: 'ému' })).toBeNull()
})

test('au Registre, la réponse part et le Registre s’ouvre', async () => {
  ouvrir(LUNA)
  await userEvent.type(
    screen.getByRole('textbox', { name: 'Répondre devant le camp' }),
    'Le livre VII !{Enter}',
  )
  expect(api.repondreAuRegistre).toHaveBeenLastCalledWith(
    { auteur: 'luna', texte: 'Le livre VII !' },
    expect.anything(),
  )
  await vi.waitFor(() => {
    expect(auRegistre).toHaveBeenCalled()
  })
})

test('en murmure, la réponse part et le dit', async () => {
  ouvrir(LUNA)
  await userEvent.click(screen.getByRole('radio', { name: 'En murmure' }))
  await userEvent.type(
    screen.getByRole('textbox', { name: 'Rien qu’à Luna' }),
    'Et Alésia ?{Enter}',
  )
  expect(api.repondreAuMot).toHaveBeenLastCalledWith(
    { auteur: 'luna', texte: 'Et Alésia ?' },
    expect.anything(),
  )
  expect(await screen.findByText(/Parti chez Luna/)).toBeInTheDocument()
})

test('sur mon propre mot, seulement les réactions', () => {
  ouvrir(LUNA, true)
  expect(screen.getByText(/César !/)).toBeInTheDocument()
  expect(screen.queryByRole('radiogroup')).toBeNull()
  expect(screen.queryByRole('button', { name: 'ému' })).toBeNull()
})
