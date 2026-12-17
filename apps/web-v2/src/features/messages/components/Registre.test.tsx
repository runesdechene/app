/**
 * QUOI     — le Registre : les messages des canaux cochés, le préfixe du canal quand plusieurs
 *            sont cochés, et l'écriture dans le canal choisi.
 */
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { beforeEach, expect, test, vi } from 'vitest'
import type { Passage } from '../api/lireRegistre'
import { Registre } from './Registre'

const api = vi.hoisted(() => ({
  fetchRegistre: vi.fn(),
  ecrire: vi.fn(),
  ecouterRegistre: vi.fn(() => () => undefined),
  chercherExplorateurs: vi.fn(),
  fetchRegistreNonLus: vi.fn(() => Promise.resolve({ messages: 0, mentions: 0 })),
  marquerRegistreLu: vi.fn(() => Promise.resolve()),
  fetchPassages: vi.fn<() => Promise<Passage[]>>(() => Promise.resolve([])),
  reagirAuMessage: vi.fn(() => Promise.resolve()),
  modifierMessage: vi.fn(() => Promise.resolve()),
  retirerMessage: vi.fn(() => Promise.resolve()),
  fetchCanalDuCamp: vi.fn(() => Promise.resolve(false)),
}))
vi.mock('../api/registre', () => api)

const URIEL = { id: 'u1', nom: 'Uriel', avatar: null }
const GAUTIER = { id: 'u2', nom: 'Gautier', avatar: null }
const KELPIE = { id: 'u9', nom: 'Kelpie', avatar: null }

// Un message de Gautier, et qui l'a applaudi (moi compris, si `applaudi`).
function balade(qui: (typeof URIEL)[], applaudi: boolean) {
  const quand = '2026-09-28T07:12:00Z'
  const message = {
    id: 7,
    canal: 'general',
    canalNom: null,
    canalCouleur: null,
    texte: 'Belle balade hier.',
    quand,
    auteur: GAUTIER,
  }
  const reactions = qui.map((p) => ({ ...p, emotion: 'applaudir' }))
  const emotions = {
    compte: qui.length > 0 ? { applaudir: qui.length } : {},
    mienne: applaudi ? 'applaudir' : null,
  }
  return { ...message, moi: false, mentions: [], mentionneMoi: false, reactions, emotions }
}

beforeEach(() => {
  vi.clearAllMocks()
  localStorage.clear()
  api.fetchRegistre.mockResolvedValue([
    {
      id: 1,
      canal: 'general',
      canalNom: null,
      canalCouleur: null,
      texte: 'Il y a du monde ici bas ?',
      quand: '2026-09-28T07:12:00Z',
      auteur: URIEL,
      moi: true,
      mentions: [],
      mentionneMoi: false,
      reactions: [],
      emotions: { compte: {}, mienne: null },
    },
    {
      id: 2,
      canal: 'bugs',
      canalNom: null,
      canalCouleur: null,
      texte: 'Je ne peux pas planter un lieu.',
      quand: '2026-09-28T07:15:00Z',
      auteur: GAUTIER,
      moi: false,
      mentions: [],
      mentionneMoi: false,
      reactions: [],
      emotions: { compte: {}, mienne: null },
    },
  ])
  api.ecrire.mockResolvedValue(undefined)
})

function monter(adresse = '/messages') {
  const router = createMemoryRouter([{ path: '*', element: <Registre /> }], {
    initialEntries: [adresse],
  })
  render(
    <QueryClientProvider client={new QueryClient()}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  )
}

test('chaque message, et le préfixe du canal des bugs', async () => {
  monter()
  const registre = await screen.findByRole('list', { name: 'Registre' })
  expect(await within(registre).findByText(/Il y a du monde ici bas/)).toBeInTheDocument()
  const [, bug] = within(registre).getAllByRole('listitem')
  expect(bug).toHaveTextContent('Gautier [Bug & Suggestions] Je ne peux pas planter un lieu.')
})

test('décocher un canal retire ses messages ; le préfixe « Bug & Suggestions » reste', async () => {
  monter()
  const registre = await screen.findByRole('list', { name: 'Registre' })
  await within(registre).findByText(/Il y a du monde ici bas/)
  await userEvent.click(screen.getByRole('button', { name: 'Tout le monde' }))
  expect(within(registre).queryByText(/Il y a du monde ici bas/)).toBeNull()
  expect(within(registre).getByRole('listitem')).toHaveTextContent('[Bug & Suggestions]')
})

test('on écrit dans le canal choisi ; le champ se vide', async () => {
  monter()
  await screen.findByRole('list', { name: 'Registre' })
  const canal = screen.getByRole('button', { name: 'Canal : Tout le monde' })
  await userEvent.click(canal)
  await userEvent.click(screen.getByRole('option', { name: 'Bugs & suggestions' }))
  expect(screen.queryByRole('listbox')).toBeNull()
  expect(screen.getByRole('button', { name: 'Canal : Bugs & suggestions' })).toBeInTheDocument()
  await userEvent.type(screen.getByRole('textbox', { name: 'Écrire quelque chose' }), '  Merci !  ')
  await userEvent.click(screen.getByRole('button', { name: 'Envoyer' }))
  expect(api.ecrire).toHaveBeenCalledWith('bugs', 'Merci !', [], null)
  expect(screen.getByRole('textbox', { name: 'Écrire quelque chose' })).toHaveValue('')
})

test('les messages d’affilée d’une même personne se groupent : ni portrait ni nom répétés', async () => {
  api.fetchRegistre.mockResolvedValue([
    {
      id: 1,
      canal: 'general',
      canalNom: null,
      canalCouleur: null,
      texte: 'Toujours.',
      quand: '2026-09-28T07:14:00Z',
      auteur: GAUTIER,
      moi: false,
      mentions: [],
      mentionneMoi: false,
      reactions: [],
      emotions: { compte: {}, mienne: null },
    },
    {
      id: 2,
      canal: 'bugs',
      canalNom: null,
      canalCouleur: null,
      texte: 'J’en ai marre.',
      quand: '2026-09-28T07:15:00Z',
      auteur: GAUTIER,
      moi: false,
      mentions: [],
      mentionneMoi: false,
      reactions: [],
      emotions: { compte: {}, mienne: null },
    },
    {
      id: 3,
      canal: 'general',
      canalNom: null,
      canalCouleur: null,
      texte: 'Plus tard.',
      quand: '2026-09-28T07:40:00Z',
      auteur: GAUTIER,
      moi: false,
      mentions: [],
      mentionneMoi: false,
      reactions: [],
      emotions: { compte: {}, mienne: null },
    },
  ])
  monter()
  const registre = await screen.findByRole('list', { name: 'Registre' })
  const [premier, suite, apresUnSilence] = await within(registre).findAllByRole('listitem')
  expect(premier).toHaveTextContent('Gautier Toujours.')
  expect(suite).toHaveTextContent('[Bug & Suggestions] J’en ai marre.')
  expect(suite).not.toHaveTextContent('Gautier')
  // Vingt-cinq minutes plus tard : un nouveau bloc, avec son nom.
  expect(apresUnSilence).toHaveTextContent('Gautier Plus tard.')
})

test('dans un groupe, le préfixe « Bug & Suggestions » ne s’écrit qu’une fois', async () => {
  const bug = (id: number, minute: number, texte: string) => ({
    id,
    canal: 'bugs',
    canalNom: null,
    canalCouleur: null,
    texte,
    quand: `2026-09-28T07:${String(minute).padStart(2, '0')}:00Z`,
    auteur: GAUTIER,
    moi: false,
    mentions: [],
    mentionneMoi: false,
    reactions: [],
    emotions: { compte: {}, mienne: null },
  })
  api.fetchRegistre.mockResolvedValue([
    bug(1, 14, 'La carte ne charge pas.'),
    bug(2, 15, 'Même en rechargeant.'),
    bug(3, 16, 'Sur Firefox aussi.'),
  ])
  monter()
  const registre = await screen.findByRole('list', { name: 'Registre' })
  const [premier, deuxieme, troisieme] = await within(registre).findAllByRole('listitem')
  expect(premier).toHaveTextContent('[Bug & Suggestions] La carte ne charge pas.')
  expect(deuxieme).not.toHaveTextContent('[Bug & Suggestions]')
  expect(troisieme).not.toHaveTextContent('[Bug & Suggestions]')
})

test('un séparateur à chaque nouveau jour ; minuit coupe un groupe', async () => {
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date(2026, 8, 28, 21, 0))
  const message = (id: number, quand: Date, texte: string) => ({
    id,
    canal: 'general',
    canalNom: null,
    canalCouleur: null,
    texte,
    quand: quand.toISOString(),
    auteur: GAUTIER,
    moi: false,
    mentions: [],
    mentionneMoi: false,
    reactions: [],
    emotions: { compte: {}, mienne: null },
  })
  api.fetchRegistre.mockResolvedValue([
    message(1, new Date(2026, 8, 27, 23, 58), 'Bonne nuit.'),
    message(2, new Date(2026, 8, 28, 0, 2), 'Ah non, encore une chose.'),
  ])
  monter()
  const registre = await screen.findByRole('list', { name: 'Registre' })
  await within(registre).findByText(/encore une chose/)
  const jours = within(registre).getAllByRole('separator')
  expect(jours.map((j) => j.textContent)).toEqual(['Hier', 'Aujourd’hui'])
  // Quatre minutes d'écart, mais pas le même jour : le nom revient.
  expect(within(registre).getAllByRole('listitem')[1]).toHaveTextContent('Gautier Ah non')
  vi.useRealTimers()
})

test('« @ » puis le début d’un nom propose des Explorateurs ; le choisir le mentionne', async () => {
  api.chercherExplorateurs.mockResolvedValue([
    { id: 'u2', nom: 'Gautier de Bilskimir', avatar: null },
  ])
  monter()
  await screen.findByRole('list', { name: 'Registre' })
  const champ = screen.getByRole('textbox', { name: 'Écrire quelque chose' })
  await userEvent.type(champ, 'Salut @Gau')
  const proposition = await screen.findByRole('option', { name: /Gautier de Bilskimir/ })
  fireEvent.pointerDown(proposition)
  expect(champ).toHaveValue('Salut @Gautier de Bilskimir ')
  expect(screen.queryByRole('listbox', { name: 'Mentionner' })).toBeNull()
  // Une lettre tapée aussitôt : une image plus tard, le curseur est toujours derrière elle.
  fireEvent.change(champ, { target: { value: 'Salut @Gautier de Bilskimir t' } })
  await new Promise(requestAnimationFrame)
  expect((champ as HTMLInputElement).selectionStart).toBe('Salut @Gautier de Bilskimir t'.length)
  await userEvent.type(champ, 'u as vu ?')
  await userEvent.click(screen.getByRole('button', { name: 'Envoyer' }))
  expect(api.ecrire).toHaveBeenCalledWith(
    'general',
    'Salut @Gautier de Bilskimir tu as vu ?',
    ['u2'],
    null,
  )
})

test('au clavier : les flèches choisissent dans la liste, Entrée mentionne sans envoyer', async () => {
  api.chercherExplorateurs.mockResolvedValue([
    { id: 'u2', nom: 'Le Barde', avatar: null },
    { id: 'u3', nom: 'Le Marcheur de Plumes', avatar: null },
  ])
  monter()
  await screen.findByRole('list', { name: 'Registre' })
  const champ = screen.getByRole('textbox', { name: 'Écrire quelque chose' })
  await userEvent.type(champ, '@le')
  await screen.findByRole('option', { name: /Le Marcheur de Plumes/ })
  expect(screen.getByRole('option', { name: /Le Barde/ })).toHaveAttribute('aria-selected', 'true')
  await userEvent.keyboard('{ArrowDown}')
  expect(screen.getByRole('option', { name: /Le Marcheur/ })).toHaveAttribute(
    'aria-selected',
    'true',
  )
  await userEvent.keyboard('{Enter}')
  expect(champ).toHaveValue('@Le Marcheur de Plumes ')
  expect(api.ecrire).not.toHaveBeenCalled()
  await userEvent.type(champ, '@le')
  await screen.findByRole('listbox', { name: 'Mentionner' })
  await userEvent.keyboard('{Escape}')
  expect(screen.queryByRole('listbox', { name: 'Mentionner' })).toBeNull()
})

test('les arrivées s’écrivent dans le canal général, discrètes et sans portrait ; plus de connexions', async () => {
  api.fetchPassages.mockResolvedValue([
    { id: 'arrivee:u9', type: 'arrivee', quand: '2026-09-28T07:13:00Z', qui: KELPIE, moi: false },
  ])
  monter()
  const registre = await screen.findByRole('list', { name: 'Registre' })
  const arrivee = (await within(registre).findByText(/a rejoint EXPLORE/)).closest('li')
  if (!arrivee) throw new Error('ligne absente')
  expect(arrivee).toHaveTextContent('Kelpie a rejoint EXPLORE !')
  expect(within(arrivee).queryByRole('button')).toBeNull()
  expect(within(arrivee).queryByRole('img')).toBeNull()
  // Les arrivées vivent dans « Activité » : le canal général décoché ne les retire pas,
  // « Activité » décochée, si.
  await userEvent.click(screen.getByRole('button', { name: 'Tout le monde' }))
  expect(within(registre).getByText(/a rejoint EXPLORE/)).toBeInTheDocument()
  await userEvent.click(screen.getByRole('button', { name: /Activité/ }))
  expect(within(registre).queryByText(/a rejoint EXPLORE/)).toBeNull()
})

test('une mention s’affiche en lien vers le profil ; un message qui me mentionne se distingue', async () => {
  api.fetchRegistre.mockResolvedValue([
    {
      id: 9,
      canal: 'general',
      canalNom: null,
      canalCouleur: null,
      texte: '@Uriel tu passes samedi ?',
      quand: '2026-09-28T07:12:00Z',
      auteur: GAUTIER,
      moi: false,
      mentions: [{ id: 'u1', nom: 'Uriel' }],
      mentionneMoi: true,
      reactions: [],
      emotions: { compte: {}, mienne: null },
    },
  ])
  monter()
  const lien = await screen.findByRole('link', { name: '@Uriel' })
  expect(lien).toHaveAttribute('href', '/messages/explorateur/u1')
  expect(lien.closest('li')?.className).toMatch(/mentionne/)
})

test('le Registre ouvert est lu : le marqueur avance', async () => {
  api.marquerRegistreLu.mockClear()
  monter()
  await vi.waitFor(() => {
    expect(api.marquerRegistreLu).toHaveBeenCalled()
  })
})

test('applaudir un message passe par la base, puis le Registre se relit', async () => {
  api.fetchRegistre.mockResolvedValue([balade([], false)])
  monter()
  const mains = await screen.findByRole('button', { name: 'Applaudir le message de Gautier' })
  api.fetchRegistre.mockResolvedValue([balade([URIEL], true)])
  await userEvent.click(mains)
  expect(api.reagirAuMessage).toHaveBeenCalledWith(7, 'applaudir')
  expect(await screen.findByRole('button', { name: 'Voir qui a réagi (1)' })).toBeInTheDocument()
})

test('des arrivées d’affilée : une seule ligne, sans bouton de bienvenue', async () => {
  const ASH = { id: 'u8', nom: 'Ash', avatar: null }
  api.fetchPassages.mockResolvedValue([
    { id: 'arrivee:u9', type: 'arrivee', quand: '2026-09-28T07:13:00Z', qui: KELPIE, moi: false },
    { id: 'arrivee:u8', type: 'arrivee', quand: '2026-09-28T07:14:00Z', qui: ASH, moi: false },
  ])
  monter()
  const registre = await screen.findByRole('list', { name: 'Registre' })
  const groupe = (await within(registre).findByText(/ont rejoint EXPLORE/)).closest('li')
  if (!groupe) throw new Error('ligne absente')
  expect(groupe).toHaveTextContent('Kelpie et Ash ont rejoint EXPLORE !')
  expect(within(groupe).queryByRole('button')).toBeNull()
})

test('un canal décoché le reste à la prochaine ouverture ; « Activité » ne s’écrit pas', async () => {
  monter()
  await userEvent.click(await screen.findByRole('button', { name: /Activité/ }))
  expect(screen.getByRole('button', { name: /Activité/ })).toHaveAttribute('aria-pressed', 'false')
  cleanup()
  monter()
  expect(await screen.findByRole('button', { name: /Activité/ })).toHaveAttribute(
    'aria-pressed',
    'false',
  )
  await userEvent.click(screen.getByRole('button', { name: /^Canal :/ }))
  expect(screen.queryByRole('option', { name: /Activité/ })).toBeNull()
})

test('ni Compagnies ni « ＋ Compagnies » ; au camp aussi, on écrit d’office à tout le monde', async () => {
  api.fetchCanalDuCamp.mockResolvedValueOnce(true)
  monter('/campement')
  expect(await screen.findByRole('button', { name: 'Campement' })).toBeInTheDocument()
  expect(screen.queryByRole('link', { name: /Compagnies/ })).toBeNull()
  expect(screen.getByRole('textbox', { name: 'Écrire quelque chose' })).toBeInTheDocument()
})

test('?canal=campement : qui y a sa place écrit au camp', async () => {
  api.fetchCanalDuCamp.mockResolvedValueOnce(true)
  monter('/campement?canal=campement')
  expect(await screen.findByRole('button', { name: 'Campement' })).toBeInTheDocument()
  const champ = screen.getByRole('textbox', { name: 'Écrire au camp' })
  await userEvent.type(champ, 'Bonsoir le camp{Enter}')
  expect(api.ecrire).toHaveBeenCalledWith('campement', 'Bonsoir le camp', [], null)
})

test('les 50 derniers messages d’abord ; les précédents en remontant', async () => {
  const base = balade([], false)
  api.fetchRegistre.mockResolvedValue(
    Array.from({ length: 60 }, (_, i) => ({
      ...base,
      id: i + 1,
      texte: `Message ${String(i + 1)}`,
    })),
  )
  monter()
  const registre = await screen.findByRole('list', { name: 'Registre' })
  expect(await within(registre).findByText('Message 60')).toBeInTheDocument()
  expect(within(registre).getByText('Message 20')).toBeInTheDocument()
  expect(within(registre).queryByText('Message 1')).toBeNull()
  fireEvent.scroll(registre, { target: { scrollTop: 0 } })
  expect(await within(registre).findByText('Message 1')).toBeInTheDocument()
})

test('répondre à un message : sa citation sur la barre, la réponse part dans son canal', async () => {
  monter()
  const registre = await screen.findByRole('list', { name: 'Registre' })
  fireEvent.contextMenu(await within(registre).findByText('Je ne peux pas planter un lieu.'))
  await userEvent.click(screen.getByRole('menuitem', { name: 'Répondre' }))
  expect(screen.getByText(/Répondre à/)).toHaveTextContent(
    'Gautier · Je ne peux pas planter un lieu.',
  )
  expect(screen.getByRole('button', { name: 'Canal : Bugs & suggestions' })).toBeInTheDocument()
  await userEvent.type(screen.getByRole('textbox', { name: 'Écrire quelque chose' }), 'Je regarde')
  await userEvent.click(screen.getByRole('button', { name: 'Envoyer' }))
  expect(api.ecrire).toHaveBeenCalledWith('bugs', 'Je regarde', [], 2)
  expect(screen.queryByText(/Répondre à/)).toBeNull()
})
