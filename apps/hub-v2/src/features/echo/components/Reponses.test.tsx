/**
 * QUOI     — l'écran des réponses : les non lues en tête, la lecture, le rangement des absences, le marquage.
 */
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { vi } from 'vitest'
import type { Reponse } from '../api/reponses'
import { Reponses } from './Reponses'

const api = vi.hoisted(() => ({ lireReponses: vi.fn(), marquerReponse: vi.fn() }))
vi.mock('../api/reponses', () => ({ lireReponses: api.lireReponses, marquerReponse: api.marquerReponse }))

const r = (x: Partial<Reponse>): Reponse => ({
  id: 'a', de: 'camille@exemple.fr', nom: 'Camille', objet: 'Re: Loki', texte: 'Super lettre, merci !', genre: 'reponse',
  recuLe: '2026-12-01T17:42:00Z', lu: false, premiere: true, abonne: true, lettre: 'Loki n’est pas le frère de Thor', ...x,
})

function afficher() {
  render(<QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}><Reponses /></QueryClientProvider>)
}

beforeEach(() => { vi.clearAllMocks() })

test('la première réponse s’ouvre, avec la lettre dont elle parle et un lien pour répondre', async () => {
  api.lireReponses.mockResolvedValue([r({}), r({ id: 'b', nom: 'Julien', texte: 'Bravo', lu: true, premiere: false })])
  afficher()
  expect(await screen.findByRole('heading', { name: 'Camille' })).toBeInTheDocument()
  expect(screen.getByText('Première réponse')).toBeInTheDocument()
  expect(screen.getByText('En réponse à la lettre').parentElement).toHaveTextContent('Loki n’est pas le frère de Thor')
  expect(screen.getByRole('link', { name: 'Répondre' })).toHaveAttribute('href', 'mailto:camille@exemple.fr?subject=Re%3A%20Loki')
  // Seule la non lue porte un point.
  expect(screen.getAllByRole('img', { name: 'Non lue' })).toHaveLength(1)
})

test('cliquer une autre réponse l’ouvre', async () => {
  api.lireReponses.mockResolvedValue([r({}), r({ id: 'b', nom: 'Julien', texte: 'Bravo pour la lettre', lu: true })])
  afficher()
  await userEvent.click(await screen.findByRole('button', { name: /Julien/ }))
  expect(screen.getByRole('heading', { name: 'Julien' })).toBeInTheDocument()
  expect(screen.getByText('Bravo pour la lettre', { selector: 'p' })).toBeInTheDocument()
})

test('marquer comme lue envoie le geste à la base', async () => {
  api.lireReponses.mockResolvedValue([r({})])
  api.marquerReponse.mockResolvedValue(undefined)
  afficher()
  await userEvent.click(await screen.findByRole('button', { name: 'Marquer comme lue' }))
  expect(api.marquerReponse).toHaveBeenCalledWith('a', true)
})

test('les absences et désabonnements sont rangés à part, sans « Répondre »', async () => {
  api.lireReponses.mockResolvedValue([r({}), r({ id: 'b', nom: null, de: 'robot@exemple.fr', genre: 'absence', texte: 'Je suis absent', premiere: false })])
  afficher()
  await screen.findByRole('heading', { name: 'Camille' })
  expect(screen.queryByText('Je suis absent')).not.toBeInTheDocument()
  await userEvent.click(screen.getByRole('button', { name: /Rangées : absences et désabonnements \(1\)/ }))
  expect(await screen.findByRole('heading', { name: 'robot@exemple.fr' })).toBeInTheDocument()
  expect(screen.queryByRole('link', { name: 'Répondre' })).not.toBeInTheDocument()
})

test('rien reçu : l’écran le dit', async () => {
  api.lireReponses.mockResolvedValue([])
  afficher()
  expect(await screen.findByText(/Aucune réponse pour l’instant/)).toBeInTheDocument()
})

test('la base pas prête : le message de l’erreur est dit', async () => {
  api.lireReponses.mockRejectedValue(new Error('Les réponses ne sont pas encore branchées à la base : la migration 601 reste à appliquer.'))
  afficher()
  expect(await screen.findByRole('alert')).toHaveTextContent('migration 601')
})
