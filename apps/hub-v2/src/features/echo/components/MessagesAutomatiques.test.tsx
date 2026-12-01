/**
 * QUOI     — la page des messages automatiques : les quatre parcours, la frise, l'allumage sur confirmation,
 *            les gestes des suites (jour, nouvel e-mail) et le message de première réponse.
 */
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { vi } from 'vitest'
import type { Suite } from '../api/suites'
import { MessagesAutomatiques } from './MessagesAutomatiques'

const suites = vi.hoisted(() => ({ lireSuites: vi.fn(), activerSuite: vi.fn(), ajouterEtape: vi.fn(), reglerEtape: vi.fn() }))
const messages = vi.hoisted(() => ({ lireMessage: vi.fn(), enregistrerMessage: vi.fn() }))
vi.mock('../api/suites', () => suites)
vi.mock('../api/messages', () => messages)

const etape = (id: number, jour: number, objet: string) => ({ id, jour, missiveId: id + 100, objet, envoyes: 0 })
const suite = (s: Partial<Suite> & Pick<Suite, 'cle'>): Suite => ({ nom: s.cle, active: false, enCours: 0, finis: 0, arretes: 0, etapes: [], ...s })
const SUITES: Suite[] = [
  suite({ cle: 'bienvenue', nom: 'Bienvenue', etapes: [etape(1, 0, 'Bienvenue chez nous'), etape(2, 3, 'Notre histoire')] }),
  suite({ cle: 'apres_achat', nom: 'Après le premier achat' }),
  suite({ cle: 'stand', nom: 'Bienvenue du stand' }),
]
const MESSAGE = { actif: false, objet: 'Merci pour ta réponse', texte: 'Merci {prénom} !\n\n{questionnaire}' }

function afficher() {
  const router = createMemoryRouter(
    [{ path: '/echo/automatiques', Component: MessagesAutomatiques }, { path: '/echo/ecrire/:id', element: <p>Éditeur</p> }],
    { initialEntries: ['/echo/automatiques'] },
  )
  render(<QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}><RouterProvider router={router} /></QueryClientProvider>)
  return router
}

beforeEach(() => {
  vi.clearAllMocks()
  suites.lireSuites.mockResolvedValue(SUITES)
  messages.lireMessage.mockResolvedValue(MESSAGE)
  suites.activerSuite.mockResolvedValue(undefined)
  suites.reglerEtape.mockResolvedValue(undefined)
  messages.enregistrerMessage.mockResolvedValue(undefined)
})

const liste = () => screen.getByRole('navigation', { name: 'Les parcours' })

test('les quatre parcours sont listés, la Bienvenue est ouverte, avec le lien entre les deux premiers', async () => {
  afficher()
  expect(await screen.findByRole('heading', { name: 'Bienvenue' })).toBeInTheDocument()
  for (const nom of ['Bienvenue', 'Après le premier achat', 'Bienvenue du stand', 'Première réponse']) {
    // « Bienvenue » ne doit pas retrouver aussi « Bienvenue du stand ».
    expect(screen.getByRole('button', { name: new RegExp(`^${nom}(?! du stand)`) })).toBeInTheDocument()
  }
  expect(screen.getByText(/prend le relais de la Bienvenue/)).toBeInTheDocument()
  expect(liste()).toHaveTextContent('Éteinte · 2 e-mails')
  expect(liste()).toHaveTextContent('Éteinte · aucun e-mail')
})

test('la frise dit le déclencheur, chaque e-mail avec son délai, la fin, qui entre et qui sort', async () => {
  afficher()
  expect(await screen.findByText('Quelqu’un s’inscrit')).toBeInTheDocument()
  expect(screen.getByText('1 heure après l’inscription')).toBeInTheDocument()
  expect(screen.getByText('3 jours plus tard')).toBeInTheDocument()
  expect(screen.getByText('Fin')).toBeInTheDocument()
  expect(screen.getByText('Les inscrits qui ont donné leur accord aux nouvelles.')).toBeInTheDocument()
  expect(screen.getAllByRole('link', { name: 'Écrire cet e-mail' }).map((l) => l.getAttribute('href'))).toEqual(['/echo/ecrire/101', '/echo/ecrire/102'])
})

test('allumer demande une confirmation : rien ne part tant qu’elle n’est pas donnée', async () => {
  afficher()
  await userEvent.click(await screen.findByRole('switch', { name: 'Bienvenue' }))
  expect(screen.getByText(/part tout seul à chaque personne qui entre/)).toBeInTheDocument()
  expect(suites.activerSuite).not.toHaveBeenCalled()
  await userEvent.click(screen.getByRole('button', { name: 'Confirmer : allumer' }))
  expect(suites.activerSuite).toHaveBeenCalledWith('bienvenue', true)
})

test('annuler la confirmation n’allume rien', async () => {
  afficher()
  await userEvent.click(await screen.findByRole('switch', { name: 'Bienvenue' }))
  await userEvent.click(screen.getByRole('button', { name: 'Annuler' }))
  expect(suites.activerSuite).not.toHaveBeenCalled()
  expect(screen.queryByText(/part tout seul à chaque personne/)).not.toBeInTheDocument()
})

test('allumée, elle porte une gélule verte « Allumée », ses chiffres, et s’éteint d’un clic sans confirmation', async () => {
  suites.lireSuites.mockResolvedValue([{ ...SUITES[0], active: true, enCours: 12, finis: 40, arretes: 3 }, SUITES[1], SUITES[2]])
  afficher()
  expect(await screen.findByText('12 en cours · 40 finis · 3 arrêtés par un achat')).toBeInTheDocument()
  expect(liste()).toHaveTextContent('Allumée · 2 e-mails')
  await userEvent.click(screen.getByRole('switch', { name: 'Bienvenue' }))
  expect(suites.activerSuite).toHaveBeenCalledWith('bienvenue', false)
  expect(screen.queryByRole('button', { name: 'Confirmer : allumer' })).not.toBeInTheDocument()
})

test('un parcours sans e-mail refuse de s’allumer et dit d’écrire d’abord', async () => {
  afficher()
  await userEvent.click(await screen.findByRole('button', { name: /^Après le premier achat/ }))
  await userEvent.click(screen.getByRole('switch', { name: 'Après le premier achat' }))
  expect(screen.getByText(/aucun e-mail : l’allumer n’enverrait rien/)).toBeInTheDocument()
  expect(screen.queryByRole('button', { name: 'Confirmer : allumer' })).not.toBeInTheDocument()
  expect(suites.activerSuite).not.toHaveBeenCalled()
})

test('la base qui refuse d’allumer : son message est dit', async () => {
  suites.activerSuite.mockRejectedValue(new Error('Une suite active garde au moins un e-mail écrit'))
  afficher()
  await userEvent.click(await screen.findByRole('switch', { name: 'Bienvenue' }))
  await userEvent.click(screen.getByRole('button', { name: 'Confirmer : allumer' }))
  expect(await screen.findByRole('alert')).toHaveTextContent('Une suite active garde au moins un e-mail écrit')
})

test('changer le jour d’un e-mail : Entrée valide', async () => {
  afficher()
  await userEvent.click((await screen.findAllByRole('button', { name: /Changer le jour/ }))[1] as HTMLElement)
  const champ = screen.getByLabelText('Jour')
  await userEvent.clear(champ)
  await userEvent.type(champ, '5{Enter}')
  expect(suites.reglerEtape).toHaveBeenCalledWith(2, 5)
})

test('ajouter un e-mail propose trois jours après le dernier, puis ouvre l’éditeur', async () => {
  suites.ajouterEtape.mockResolvedValue(77)
  const router = afficher()
  await userEvent.click(await screen.findByRole('button', { name: '+ Ajouter un e-mail' }))
  expect(screen.getByLabelText('Jour')).toHaveValue(6)
  await userEvent.click(screen.getByRole('button', { name: 'Ajouter' }))
  expect(suites.ajouterEtape).toHaveBeenCalledWith('bienvenue', 6)
  await vi.waitFor(() => { expect(router.state.location.pathname).toBe('/echo/ecrire/77') })
})

test('un parcours vide propose d’écrire le premier e-mail', async () => {
  afficher()
  await userEvent.click(await screen.findByRole('button', { name: /^Bienvenue du stand/ }))
  expect(screen.getByText('Aucun e-mail pour l’instant')).toBeInTheDocument()
  await userEvent.click(screen.getByRole('button', { name: 'Écrire le premier e-mail' }))
  expect(screen.getByLabelText('Jour')).toHaveValue(0)
})

describe('la première réponse', () => {
  async function ouvrir() {
    afficher()
    await userEvent.click(await screen.findByRole('button', { name: /^Première réponse/ }))
  }

  test('un seul e-mail, tout de suite : son objet et son texte s’écrivent ici, avec l’aperçu', async () => {
    await ouvrir()
    expect(screen.getByText('Quelqu’un répond à une lettre')).toBeInTheDocument()
    expect(screen.getByText('Tout de suite')).toBeInTheDocument()
    expect(screen.getByLabelText('L’objet')).toHaveValue('Merci pour ta réponse')
    expect(screen.getByText(/Merci Camille !/)).toBeInTheDocument()
    expect(screen.getByText(/qui-es-tu\?j=/)).toBeInTheDocument()
  })

  test('elle naît éteinte ; allumer demande la confirmation, puis enregistre l’état avec le texte déjà enregistré', async () => {
    await ouvrir()
    await userEvent.click(screen.getByRole('switch', { name: 'Première réponse' }))
    expect(messages.enregistrerMessage).not.toHaveBeenCalled()
    await userEvent.click(screen.getByRole('button', { name: 'Confirmer : allumer' }))
    expect(messages.enregistrerMessage).toHaveBeenCalledWith({ ...MESSAGE, actif: true })
  })

  test('allumer ne publie pas une frappe en cours : seul le texte enregistré part', async () => {
    await ouvrir()
    await userEvent.type(screen.getByLabelText('L’objet'), ' EN COURS')
    await userEvent.click(screen.getByRole('switch', { name: 'Première réponse' }))
    await userEvent.click(screen.getByRole('button', { name: 'Confirmer : allumer' }))
    expect(messages.enregistrerMessage).toHaveBeenCalledWith({ ...MESSAGE, actif: true })
  })

  test('enregistrer le texte garde l’état : éteinte reste éteinte', async () => {
    await ouvrir()
    await userEvent.type(screen.getByLabelText('L’objet'), ' !')
    await userEvent.click(screen.getByRole('button', { name: 'Enregistrer' }))
    expect(messages.enregistrerMessage).toHaveBeenCalledWith({ ...MESSAGE, objet: 'Merci pour ta réponse !', actif: false })
  })

  test('allumée, elle s’éteint tout de suite', async () => {
    messages.lireMessage.mockResolvedValue({ ...MESSAGE, actif: true })
    await ouvrir()
    await userEvent.click(screen.getByRole('switch', { name: 'Première réponse' }))
    expect(messages.enregistrerMessage).toHaveBeenCalledWith({ ...MESSAGE, actif: false })
  })

  test('sans objet, on ne peut pas enregistrer ; sans {questionnaire}, l’écran le dit', async () => {
    await ouvrir()
    await userEvent.clear(screen.getByLabelText('L’objet'))
    expect(screen.getByRole('button', { name: 'Enregistrer' })).toBeDisabled()
    await userEvent.clear(screen.getByLabelText('Le texte'))
    await userEvent.type(screen.getByLabelText('Le texte'), 'Merci !')
    expect(screen.getByText('Le lien du sondage n’est pas dans le texte.')).toBeInTheDocument()
  })
})

test('les suites illisibles : l’erreur est dite, et la première réponse reste utilisable', async () => {
  suites.lireSuites.mockRejectedValue(new Error('Les suites ne sont pas lisibles.'))
  afficher()
  expect(await screen.findByRole('alert')).toHaveTextContent('Les suites ne sont pas lisibles.')
  expect(await screen.findByRole('heading', { name: 'Première réponse' })).toBeInTheDocument()
  expect(screen.queryByRole('button', { name: /^Bienvenue/ })).not.toBeInTheDocument()
})

test('rien n’est lisible : l’erreur est dite et aucune liste n’est montrée', async () => {
  suites.lireSuites.mockRejectedValue(new Error('suites KO'))
  messages.lireMessage.mockRejectedValue(new Error('message KO'))
  afficher()
  expect(await screen.findByText('suites KO')).toBeInTheDocument()
  expect(screen.getByText('message KO')).toBeInTheDocument()
  expect(screen.queryByRole('navigation', { name: 'Les parcours' })).not.toBeInTheDocument()
})
