/**
 * QUOI     — le message de « première réponse » naît éteint, ne s'allume qu'après confirmation, s'éteint d'un clic.
 */
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { vi } from 'vitest'
import { PremiereReponse } from './PremiereReponse'

const api = vi.hoisted(() => ({ lireMessage: vi.fn(), enregistrerMessage: vi.fn() }))
vi.mock('../api/messages', () => ({ lireMessage: api.lireMessage, enregistrerMessage: api.enregistrerMessage }))

const ETEINT = { actif: false, objet: 'Merci pour ta réponse', texte: 'Merci {prénom} !\n\n{questionnaire}\n\nUriel' }

function afficher() {
  render(<QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}><PremiereReponse /></QueryClientProvider>)
}

beforeEach(() => {
  vi.clearAllMocks()
  api.enregistrerMessage.mockResolvedValue(undefined)
})

test('il est éteint à l’ouverture, et l’aperçu met un prénom et le sondage', async () => {
  api.lireMessage.mockResolvedValue(ETEINT)
  afficher()
  expect(await screen.findByText('Éteint')).toBeInTheDocument()
  expect(screen.getByText(/Merci Camille !/)).toBeInTheDocument()
  expect(screen.getByText(/qui-es-tu\?j=/)).toBeInTheDocument()
})

test('« Allumer… » demande une confirmation : rien n’est enregistré tant qu’on n’a pas confirmé', async () => {
  api.lireMessage.mockResolvedValue(ETEINT)
  afficher()
  await userEvent.click(await screen.findByRole('button', { name: 'Allumer…' }))
  expect(screen.getByText(/toute seule, sans que tu le voies partir/)).toBeInTheDocument()
  expect(api.enregistrerMessage).not.toHaveBeenCalled()
  await userEvent.click(screen.getByRole('button', { name: 'Confirmer : allumer' }))
  expect(api.enregistrerMessage).toHaveBeenCalledWith({ ...ETEINT, actif: true })
})

test('annuler la confirmation n’allume rien', async () => {
  api.lireMessage.mockResolvedValue(ETEINT)
  afficher()
  await userEvent.click(await screen.findByRole('button', { name: 'Allumer…' }))
  await userEvent.click(screen.getByRole('button', { name: 'Annuler' }))
  expect(api.enregistrerMessage).not.toHaveBeenCalled()
  expect(screen.queryByText(/sans que tu le voies partir/)).not.toBeInTheDocument()
})

test('enregistrer le texte garde l’état : éteint reste éteint', async () => {
  api.lireMessage.mockResolvedValue(ETEINT)
  afficher()
  await userEvent.type(await screen.findByLabelText('L’objet'), ' !')
  await userEvent.click(screen.getByRole('button', { name: 'Enregistrer' }))
  expect(api.enregistrerMessage).toHaveBeenCalledWith({ ...ETEINT, objet: 'Merci pour ta réponse !', actif: false })
})

test('allumé, il s’éteint tout de suite, sans confirmation', async () => {
  api.lireMessage.mockResolvedValue({ ...ETEINT, actif: true })
  afficher()
  expect(await screen.findByText('Allumé')).toBeInTheDocument()
  await userEvent.click(screen.getByRole('button', { name: 'Éteindre' }))
  expect(api.enregistrerMessage).toHaveBeenCalledWith({ ...ETEINT, actif: false })
})

test('sans objet ou sans texte, on ne peut ni enregistrer ni allumer', async () => {
  api.lireMessage.mockResolvedValue(ETEINT)
  afficher()
  await userEvent.clear(await screen.findByLabelText('L’objet'))
  expect(screen.getByRole('button', { name: 'Enregistrer' })).toBeDisabled()
  expect(screen.getByRole('button', { name: 'Allumer…' })).toBeDisabled()
})

test('un texte sans {questionnaire} le dit', async () => {
  api.lireMessage.mockResolvedValue({ ...ETEINT, texte: 'Merci !' })
  afficher()
  expect(await screen.findByText('Le lien du sondage n’est pas dans le texte.')).toBeInTheDocument()
})

test('la base pas prête : le message d’erreur est dit', async () => {
  api.lireMessage.mockRejectedValue(new Error('Les messages automatiques ne sont pas encore branchés à la base : la migration 601 reste à appliquer.'))
  afficher()
  expect(await screen.findByRole('alert')).toHaveTextContent('migration 601')
})
