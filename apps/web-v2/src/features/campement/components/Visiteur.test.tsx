/**
 * QUOI     — le camp vu sans Fragment : il s'ouvre comme pour un Porteur, sans fenêtre ni porte
 *            (Uriel, 21/12 : le camp est ouvert à tous).
 */
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { expect, test, vi } from 'vitest'
import { CampementScreen } from './CampementScreen'

vi.mock('../hooks/useCampement', () => ({
  campementKey: ['campement'],
  useCampement: () => ({ campement: { porteur: false, porteurs: 396, avatars: [] }, erreur: null }),
}))
vi.mock('@/shared/hooks/useSurOrdinateur', () => ({ useSurOrdinateur: () => false }))
vi.mock('../api/camp', () => ({
  fetchCamp: vi.fn(() => new Promise(() => {})),
  reagirAuFait: vi.fn(),
}))
const { fetchTableau } = vi.hoisted(() => ({ fetchTableau: vi.fn() }))
vi.mock('../api/quetes', () => ({ fetchTableau, fetchArchives: vi.fn() }))

test('sans Fragment, on entre au camp et la flèche mène au second paysage', () => {
  render(
    <QueryClientProvider client={new QueryClient()}>
      <MemoryRouter>
        <CampementScreen tchat={() => null} nonLus={{ registre: 0, conversations: [] }} />
      </MemoryRouter>
    </QueryClientProvider>,
  )
  expect(screen.getByRole('article', { name: 'Le camp' })).toBeTruthy()
  expect(screen.getByRole('button', { name: 'Aller au camp d’entraînement' })).toBeTruthy()
  expect(screen.queryByRole('dialog')).toBeNull()
  expect(screen.queryByText('Rejoindre la Confrérie')).toBeNull()
})

test('sans Fragment, le tableau et le râtelier portent un cadenas, et le tableau ne se lit pas', () => {
  render(
    <QueryClientProvider client={new QueryClient()}>
      <MemoryRouter>
        <CampementScreen tchat={() => null} nonLus={{ registre: 0, conversations: [] }} />
      </MemoryRouter>
    </QueryClientProvider>,
  )
  for (const nom of ['Le tableau de quêtes', 'Le râtelier']) {
    const icone = screen.getByRole('button', { name: nom }).querySelector('i')
    expect(icone?.getAttribute('style')).toContain('cadenas')
  }
  expect(fetchTableau).not.toHaveBeenCalled()
})
