/**
 * QUOI     — un sondage seul : ni titre ni récit, sa question et deux choix suffisent à le lancer.
 */
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { expect, test, vi } from 'vitest'
import { partager } from '../api/campement'
import { Partager } from './Partager'

vi.mock('../api/campement', () => ({ partager: vi.fn(() => Promise.resolve('id')) }))
vi.mock('../hooks/useCamp', () => ({ useCamp: () => null }))
vi.mock('@/shared/hooks/useMoi', () => ({ useMoi: () => ({ id: 'a', admin: false }) }))

test('un sondage seul part sans titre', async () => {
  render(
    <QueryClientProvider client={new QueryClient()}>
      <MemoryRouter initialEntries={['/campement/partager']}>
        <Partager />
      </MemoryRouter>
    </QueryClientProvider>,
  )
  await userEvent.click(screen.getByRole('button', { name: 'Sondage' }))
  expect(screen.queryByLabelText('TON TITRE')).toBeNull()
  const lancer = screen.getByRole('button', { name: 'Lancer mon sondage' })
  expect(lancer).toBeDisabled()
  await userEvent.type(screen.getByLabelText('Ta question'), 'Alésia ?')
  await userEvent.type(screen.getByLabelText('Choix 1'), 'Oui')
  await userEvent.type(screen.getByLabelText('Choix 2'), 'Non')
  await userEvent.click(lancer)
  expect(vi.mocked(partager).mock.calls[0]?.[0]).toMatchObject({
    titre: '',
    texte: '',
    photos: [],
    ancrage: null,
    couche: { sondage: { question: 'Alésia ?', choix: ['Oui', 'Non'], officiel: false } },
  })
})
