/**
 * QUOI     — « Lettres » montre toutes les lettres, partie ou non, avec leur état.
 */
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { vi } from 'vitest'
import { Lettres } from './Lettres'

const api = vi.hoisted(() => ({ lireLettres: vi.fn() }))
vi.mock('../api/apercu', () => ({ lireLettres: api.lireLettres }))

function afficher() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  render(<QueryClientProvider client={client}><MemoryRouter><Lettres /></MemoryRouter></QueryClientProvider>)
}

beforeEach(() => { vi.clearAllMocks() })

test('la lettre partie et le brouillon se voient, chacun avec son état', async () => {
  api.lireLettres.mockResolvedValue([
    { id: 2, objet: 'Loki n’est pas le frère de Thor', statut: 'envoyee', date: '2026-12-01T20:00:00Z', envoyes: 3950, rebonds: 102 },
    { id: 1, objet: 'Un brouillon', statut: 'brouillon', date: '2026-11-20T10:00:00Z', envoyes: 0, rebonds: 0 },
  ])
  afficher()
  expect(await screen.findByText(/Loki n’est pas le frère de Thor/)).toBeInTheDocument()
  expect(screen.getByText('Partie')).toBeInTheDocument()
  expect(screen.getByText('Brouillon')).toBeInTheDocument()
  expect(screen.getByText('3 950')).toBeInTheDocument()
  expect(screen.getByRole('link', { name: 'Écrire une lettre' })).toHaveAttribute('href', '/missives/ecrire')
})

test('aucune lettre : l’écran le dit', async () => {
  api.lireLettres.mockResolvedValue([])
  afficher()
  expect(await screen.findByText('Aucune lettre pour l’instant.')).toBeInTheDocument()
})

test('une lecture qui échoue est dite', async () => {
  api.lireLettres.mockRejectedValue(new Error('boom'))
  afficher()
  expect(await screen.findByRole('alert')).toHaveTextContent('Les lettres n’ont pas pu être lues')
})
