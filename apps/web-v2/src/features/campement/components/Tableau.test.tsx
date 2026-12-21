/**
 * QUOI     — le tableau de quêtes : la marque en tête, toucher une quête ouvre sa feuille, « écrire »
 *            ouvre le Registre avec son nom, ma quête se modifie, le bilan range aux archives.
 */
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, useLocation } from 'react-router'
import { expect, test, vi } from 'vitest'
import { bilanDeQuete, fetchTableau, poserQuete, type Quete } from '../api/quetes'
import { Tableau } from './Tableau'

const quete = (autres: Partial<Quete>): Quete => ({
  id: 'q',
  titre: 'Explorer Blandy',
  description: null,
  photo: null,
  quand: null,
  debut: null,
  finSaisie: null,
  fin: '2027-01-16',
  issue: null,
  souvenir: null,
  marque: false,
  cree: '2026-12-20T10:00:00Z',
  mienne: false,
  auteur: { id: 'remy', nom: 'Rémy', avatar: null },
  ...autres,
})

vi.mock('../api/quetes', () => ({
  fetchTableau: vi.fn(),
  fetchArchives: vi.fn(() => Promise.resolve([])),
  poserQuete: vi.fn(() => Promise.resolve('q')),
  retirerQuete: vi.fn(),
  bilanDeQuete: vi.fn(() => Promise.resolve()),
  souvenirDeQuete: vi.fn(),
}))

function Adresse() {
  return <output>{useLocation().search}</output>
}

function ouvrir() {
  render(
    <QueryClientProvider client={new QueryClient()}>
      <MemoryRouter>
        <Tableau quete={null} onFermer={() => {}} />
        <Adresse />
      </MemoryRouter>
    </QueryClientProvider>,
  )
}

test('la feuille d’une quête, puis « écrire » ouvre le Registre avec son nom', async () => {
  vi.mocked(fetchTableau).mockResolvedValue({
    quetes: [
      quete({ id: 'm', titre: 'Explorer Osselle', marque: true, description: 'Prends une lampe.' }),
      quete({ description: 'On fait le tour des remparts.' }),
    ],
    bilan: null,
  })
  ouvrir()
  await userEvent.click(await screen.findByRole('button', { name: 'Explorer Blandy' }))
  expect(screen.getByText('On fait le tour des remparts.')).toBeTruthy()
  await userEvent.click(screen.getByRole('button', { name: 'Écrire à Rémy' }))
  expect(screen.getByRole('status').textContent).toBe('?tchat=campement&mention=remy')
})

test('ma quête se modifie, et le bouton le dit', async () => {
  vi.mocked(fetchTableau).mockResolvedValue({
    quetes: [quete({ id: 'moi', titre: 'Boire une chope', mienne: true })],
    bilan: null,
  })
  ouvrir()
  await userEvent.click(await screen.findByRole('button', { name: 'Modifier ma quête' }))
  const titre = screen.getByPlaceholderText('Boire une chope à Rennes')
  await userEvent.clear(titre)
  await userEvent.type(titre, 'Boire deux chopes')
  await userEvent.click(screen.getByRole('button', { name: 'Modifier ma quête' }))
  expect(vi.mocked(poserQuete).mock.calls[0]?.[0]).toMatchObject({
    id: 'moi',
    titre: 'Boire deux chopes',
  })
})

test('le lendemain, mon bilan ouvre les archives', async () => {
  vi.mocked(fetchTableau).mockResolvedValue({
    quetes: [],
    bilan: quete({ id: 'hier', titre: 'Une balade à Blandy', mienne: true }),
  })
  ouvrir()
  expect(await screen.findByText('C’était hier. Ta quête a réussi ?')).toBeTruthy()
  await userEvent.click(screen.getByRole('button', { name: 'Réussie' }))
  expect(vi.mocked(bilanDeQuete)).toHaveBeenCalledWith('hier', 'reussie')
  expect(await screen.findByText('Les quêtes passées')).toBeTruthy()
})
