/**
 * QUOI     — la page de la signature : elle se lit, l'aperçu suit les champs, et l'enregistrement envoie ce qui est écrit.
 */
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { vi } from 'vitest'
import { Signature } from './Signature'

const api = vi.hoisted(() => ({ lireSignature: vi.fn(), enregistrerSignature: vi.fn(), deposerLogo: vi.fn() }))
vi.mock('../api/signature', () => api)

const DEPART = { actif: true, nom: 'Uriel', role: 'Fondateur de Runes de Chêne', logo: '', site: 'runesdechene.com', instagram: '@runesdechene' }

function afficher() {
  render(<QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}><Signature /></QueryClientProvider>)
}

beforeEach(() => { vi.clearAllMocks(); api.lireSignature.mockResolvedValue(DEPART) })

test('l’aperçu suit les champs', async () => {
  afficher()
  const nom = await screen.findByLabelText('Ton nom')
  await userEvent.clear(nom)
  await userEvent.type(nom, 'Mathéo')
  expect(screen.getByText('Mathéo', { selector: 'b' })).toBeInTheDocument()
  expect(screen.getByText('@runesdechene')).toBeInTheDocument()
})

test('éteinte, la signature disparaît de l’aperçu', async () => {
  afficher()
  await userEvent.click(await screen.findByRole('switch', { name: 'Ajouter la signature aux réponses' }))
  expect(screen.queryByText('Fondateur de Runes de Chêne', { selector: 'span' })).not.toBeInTheDocument()
})

test('enregistrer envoie ce qui est écrit', async () => {
  api.enregistrerSignature.mockResolvedValue(undefined)
  afficher()
  await userEvent.type(await screen.findByLabelText('Ton rôle'), ' !')
  await userEvent.click(screen.getByRole('button', { name: 'Enregistrer' }))
  expect(api.enregistrerSignature).toHaveBeenCalledWith({ ...DEPART, role: 'Fondateur de Runes de Chêne !' })
  expect(await screen.findByRole('status')).toHaveTextContent('Enregistrée')
})

test('une base pas encore prête le dit', async () => {
  api.lireSignature.mockRejectedValue(new Error('la migration 604 reste à appliquer'))
  afficher()
  expect(await screen.findByText(/migration 604/)).toBeInTheDocument()
})
