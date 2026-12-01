/**
 * QUOI     — l'Aperçu d'Écho montre les vrais chiffres, dit quand rien n'est parti, et prévient d'une lecture ratée.
 */
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import { vi } from 'vitest'
import { Apercu } from './Apercu'

const api = vi.hoisted(() => ({ lireLettres: vi.fn(), lireListes: vi.fn() }))
vi.mock('../api/apercu', () => ({ lireLettres: api.lireLettres, lireListes: api.lireListes }))

function afficher() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  render(<QueryClientProvider client={client}><Apercu /></QueryClientProvider>)
}

beforeEach(() => { vi.clearAllMocks() })

test('les abonnés, la part de rebonds et les dernières lettres', async () => {
  api.lireListes.mockResolvedValue([{ cle: 'tous', avecAccord: 3948 }])
  api.lireLettres.mockResolvedValue([
    { id: 2, objet: 'Loki n’est pas le frère de Thor', statut: 'envoyee', date: '2026-12-01T20:00:00Z', envoyes: 4000, rebonds: 100 },
    { id: 1, objet: 'Un brouillon', statut: 'brouillon', date: '2026-11-20T10:00:00Z', envoyes: 0, rebonds: 0 },
  ])
  afficher()
  expect(await screen.findByText('3 948')).toBeInTheDocument()
  expect(screen.getByText('2,5 %')).toBeInTheDocument()
  expect(screen.getByText(/Loki n’est pas le frère de Thor/)).toBeInTheDocument()
  expect(screen.queryByText(/Un brouillon/)).not.toBeInTheDocument()
})

test('rien n’est parti : l’écran le dit, sans chiffre inventé', async () => {
  api.lireListes.mockResolvedValue([{ cle: 'tous', avecAccord: 10 }])
  api.lireLettres.mockResolvedValue([])
  afficher()
  expect(await screen.findByText('Aucune lettre n’est encore partie.')).toBeInTheDocument()
  expect(screen.getAllByText('—')).toHaveLength(1)
})

test('une lecture qui échoue est dite', async () => {
  api.lireListes.mockRejectedValue(new Error('boom'))
  api.lireLettres.mockResolvedValue([])
  afficher()
  expect(await screen.findByRole('alert')).toHaveTextContent('L’aperçu n’a pas pu être lu')
})
