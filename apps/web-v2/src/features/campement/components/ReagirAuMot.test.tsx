/**
 * QUOI     — la feuille d'un mot : une émotion part au toucher (la retoucher la retire), la note
 *            part avec elle et ferme la feuille, la réponse part en murmure ; sur son propre mot, pas de gestes.
 */
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test, vi } from 'vitest'
import type { AuFeu } from '../api/lireCamp'
import { ReagirAuMot } from './ReagirAuMot'

const api = vi.hoisted(() => ({
  fetchCamp: vi.fn(),
  leverChopeFait: vi.fn(),
  poserMot: vi.fn(),
  retirerMot: vi.fn(),
  reagirAuMot: vi.fn(() => Promise.resolve()),
  repondreAuMot: vi.fn(() => Promise.resolve()),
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
  mot: 'lit « La Guerre des Gaules »',
  motVoix: null,
  reactions: [
    { qui: 'tom', nom: 'Tom', avatar: null, emotion: 'emerveille', note: 'César !', moi: false },
  ],
}

const fermer = vi.fn()

function ouvrir(au: AuFeu, aMoi = false) {
  render(
    <QueryClientProvider client={new QueryClient()}>
      <ReagirAuMot au={au} aMoi={aMoi} onFermer={fermer} />
    </QueryClientProvider>,
  )
}

test('le mot, ce que le camp en dit, et une émotion qui part au toucher', async () => {
  ouvrir(LUNA)
  expect(screen.getByText('lit « La Guerre des Gaules »')).toBeInTheDocument()
  expect(screen.getByText(/César !/)).toBeInTheDocument()
  await userEvent.click(screen.getByRole('button', { name: 'ému' }))
  expect(api.reagirAuMot).toHaveBeenLastCalledWith(
    { auteur: 'luna', emotion: 'emu', note: '' },
    expect.anything(),
  )
  expect(screen.getByRole('button', { name: 'ému' })).toHaveAttribute('aria-pressed', 'true')
  await userEvent.type(
    screen.getByRole('textbox', { name: 'Un mot avec ton émotion' }),
    'Ave{Enter}',
  )
  expect(api.reagirAuMot).toHaveBeenLastCalledWith(
    { auteur: 'luna', emotion: 'emu', note: 'Ave' },
    expect.anything(),
  )
  await vi.waitFor(() => {
    expect(fermer).toHaveBeenCalled()
  })
  await userEvent.click(screen.getByRole('button', { name: 'ému' }))
  expect(api.reagirAuMot).toHaveBeenLastCalledWith(
    { auteur: 'luna', emotion: null, note: 'Ave' },
    expect.anything(),
  )
})

test('en murmure, la réponse part et le dit', async () => {
  ouvrir(LUNA)
  await userEvent.click(screen.getByRole('radio', { name: 'En murmure' }))
  await userEvent.type(
    screen.getByRole('textbox', { name: 'Répondre à Luna' }),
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
