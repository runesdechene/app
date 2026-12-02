/**
 * QUOI     — l'accueil d'Écho : il dit combien de personnes attendent, montre leur carte avec un champ pour répondre,
 *            garde les chiffres des lettres, et prévient quand une lecture échoue.
 */
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { vi } from 'vitest'
import type { Reponse } from '../api/reponses'
import { Apercu } from './Apercu'

const api = vi.hoisted(() => ({ lireLettres: vi.fn(), lireListes: vi.fn(), lireReponses: vi.fn(), marquerReponse: vi.fn(), repondre: vi.fn() }))
vi.mock('../api/apercu', () => ({ lireLettres: api.lireLettres, lireListes: api.lireListes }))
vi.mock('../api/reponses', () => ({ lireReponses: api.lireReponses, marquerReponse: api.marquerReponse, repondre: api.repondre }))

const r = (x: Partial<Reponse>): Reponse => ({
  id: 'a', de: 'camille@exemple.fr', nom: 'Camille Roussel', objet: 'Re: Loki', texte: 'Le t-shirt existe en XL ?', genre: 'reponse',
  recuLe: new Date().toISOString(), lu: false, premiere: true, abonne: true, lettre: 'Loki n’est pas le frère de Thor', envoyees: [], ...x,
})

function afficher() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  render(<QueryClientProvider client={client}><Apercu /></QueryClientProvider>)
}

beforeEach(() => {
  vi.clearAllMocks()
  api.lireListes.mockResolvedValue([{ cle: 'tous', avecAccord: 3948 }])
  api.lireLettres.mockResolvedValue([
    { id: 2, objet: 'Loki n’est pas le frère de Thor', statut: 'envoyee', date: '2026-12-01T20:00:00Z', envoyes: 4000, rebonds: 100 },
    { id: 1, objet: 'Un brouillon', statut: 'brouillon', date: '2026-11-20T10:00:00Z', envoyes: 0, rebonds: 0 },
  ])
  api.lireReponses.mockResolvedValue([])
})

test('le titre dit combien de personnes attendent, la première carte est ouverte avec son champ', async () => {
  api.lireReponses.mockResolvedValue([r({}), r({ id: 'b', nom: 'Mathis Garnier', texte: 'Et Bilskirnir ?' }), r({ id: 'c', lu: true, nom: 'Inès' })])
  afficher()
  expect(await screen.findByRole('heading', { level: 1, name: '2 personnes attendent ta réponse' })).toBeInTheDocument()
  expect(screen.getByText('Première réponse')).toBeInTheDocument()
  expect(screen.getByRole('textbox', { name: 'Ta réponse à Camille' })).toBeInTheDocument()
  // La seconde est compacte : un clic l'ouvre.
  await userEvent.click(screen.getByRole('button', { name: /Mathis Garnier/ }))
  expect(screen.getByRole('textbox', { name: 'Ta réponse à Mathis' })).toBeInTheDocument()
})

test('Passer marque la réponse lue', async () => {
  api.lireReponses.mockResolvedValue([r({})])
  api.marquerReponse.mockResolvedValue(undefined)
  afficher()
  await userEvent.click(await screen.findByRole('button', { name: 'Passer' }))
  expect(api.marquerReponse).toHaveBeenCalledWith('a', true)
})

test('rien n’attend : « Tout est répondu », sans carte', async () => {
  api.lireReponses.mockResolvedValue([r({ lu: true })])
  afficher()
  expect(await screen.findByRole('heading', { level: 1, name: 'Tout est répondu' })).toBeInTheDocument()
  expect(screen.queryByRole('textbox')).not.toBeInTheDocument()
})

test('les absences du jour se rangent dans « Aujourd’hui »', async () => {
  api.lireReponses.mockResolvedValue([r({ id: 'x', genre: 'absence', de: 'robot@exemple.fr', nom: null })])
  afficher()
  expect(await screen.findByText('1 absence rangée, sans réponse envoyée')).toBeInTheDocument()
})

test('les abonnés, la part de rebonds et les dernières lettres', async () => {
  afficher()
  expect(await screen.findByText('3 948')).toBeInTheDocument()
  expect(screen.getByText('2,5 %')).toBeInTheDocument()
  expect(screen.getByText(/Loki n’est pas le frère de Thor/)).toBeInTheDocument()
  expect(screen.queryByText(/Un brouillon/)).not.toBeInTheDocument()
})

test('rien n’est parti : l’accueil le dit, sans chiffre inventé', async () => {
  api.lireLettres.mockResolvedValue([])
  afficher()
  expect(await screen.findByText('Aucune lettre n’est encore partie.')).toBeInTheDocument()
  expect(screen.getByText('—')).toBeInTheDocument()
})

test('les réponses pas lisibles (base pas prête) : pas de « tout est répondu », et le reste s’affiche', async () => {
  api.lireReponses.mockRejectedValue(new Error('pas prête'))
  afficher()
  expect(await screen.findByText('3 948')).toBeInTheDocument()
  expect(screen.getByRole('heading', { level: 1, name: 'Ce qui t’attend' })).toBeInTheDocument()
  expect(screen.queryByText('Tout est répondu')).not.toBeInTheDocument()
  expect(screen.getByRole('status')).toHaveTextContent('Les réponses ne sont pas lisibles')
})

test('une lecture qui échoue est dite', async () => {
  api.lireListes.mockRejectedValue(new Error('boom'))
  afficher()
  expect(await screen.findByRole('alert')).toHaveTextContent('L’accueil n’a pas pu être lu')
})
