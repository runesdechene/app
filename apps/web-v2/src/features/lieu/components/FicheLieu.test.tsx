import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { beforeEach, expect, test, vi } from 'vitest'
import { FicheLieu } from './FicheLieu'

const api = vi.hoisted(() => ({
  fetchFiche: vi.fn(),
  basculerEnvie: vi.fn(() => Promise.resolve(true)),
  fetchMoi: vi.fn(),
  fetchCoeurs: vi.fn(),
  reagirAuLieu: vi.fn(() => Promise.resolve()),
  fetchCarnet: vi.fn(() => Promise.resolve({ total: 0, mots: [] })),
  ecrireAuCarnet: vi.fn(),
  basculerCoeurMot: vi.fn(),
  effacerMot: vi.fn(),
}))
vi.mock('../api/lieu', () => api)
vi.mock('@/shared/supabase/moi', () => ({ fetchMoi: api.fetchMoi }))

const FICHE = {
  id: 'a',
  nom: 'Château de Jonjeac',
  recit: 'Un récit.',
  adresse: 'Jonjeac',
  lat: 45.9,
  lng: 6.1,
  photos: [
    { url: 'u1', vignette: 'v1' },
    { url: 'u2', vignette: 'v2' },
  ],
  type: { nom: 'Château et fortins', icone: null, couleur: '#9b3f39' },
  faits: { epoque: 'Moyen Âge', annee: 1150 },
  rubriques: { acces: null, quand: null, bonASavoir: null },
  bivouacTolere: false,
  explorateurs: { nombre: 3, derniers: [] },
  revendication: { nom: 'LES LOUPS', moi: false, depuis: '2026-09-12T10:00:00Z' },
  auteur: { id: 'l', nom: 'Luna', avatar: null },
  ajouteLe: '2026-01-01T00:00:00Z',
  ajoutADistance: false,
  recitPar: [
    { id: 'l', nom: 'Luna', avatar: null },
    { id: 'm', nom: 'Mathéo', avatar: null },
  ],
  moi: { visiteLe: null, envie: false },
}

const COEURS = {
  total: 2,
  miens: 0,
  gens: [
    { id: 'k', nom: 'Kelpie', avatar: null, nombre: 1 },
    { id: 'x', nom: 'Aelis', avatar: null, nombre: 1 },
  ],
  emotions: { compte: { applaudir: 1, coeur: 1 }, mienne: null },
  personnes: [
    { id: 'k', nom: 'Kelpie', avatar: null, emotion: 'applaudir' },
    { id: 'x', nom: 'Aelis', avatar: null, emotion: 'coeur' },
  ],
}

beforeEach(() => {
  api.fetchFiche.mockResolvedValue(FICHE)
  api.fetchMoi.mockResolvedValue({ id: 'moi', admin: false })
  api.fetchCoeurs.mockResolvedValue(COEURS)
})

const onCoeurs = vi.fn()
const onEnrichir = vi.fn()

function afficher() {
  render(
    <QueryClientProvider
      client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}
    >
      <MemoryRouter>
        <FicheLieu
          id="a"
          onOptions={vi.fn()}
          onPartager={vi.fn()}
          onCoeurs={onCoeurs}
          onEnrichir={onEnrichir}
          boutonVisite={() => <span>bouton</span>}
        />
      </MemoryRouter>
    </QueryClientProvider>,
  )
}

test('la fiche montre le lieu tel que maquetté', async () => {
  afficher()
  expect(await screen.findByRole('heading', { name: 'Château de Jonjeac' })).toBeInTheDocument()
  expect(screen.getByText('Château et fortins')).toBeInTheDocument()
  expect(screen.getByText('Moyen Âge · XIIᵉ siècle')).toBeInTheDocument()
  expect(screen.getByText('3 Explorateurs ont foulé ce lieu')).toBeInTheDocument()
  expect(screen.getByText('LES LOUPS')).toBeInTheDocument()
  expect(screen.getByRole('link', { name: /Jonjeac/ })).toHaveAttribute(
    'href',
    expect.stringContaining('45.9,6.1'),
  )
  expect(screen.getByText(/Récit enrichi par/)).toHaveTextContent('Récit enrichi par Mathéo')
  expect(screen.queryByText(/Récit de /)).not.toBeInTheDocument()
  // Dans les crédits du pied de fiche, juste sous « Lieu ajouté par… » (Uriel, 05/10).
  const ajout = screen.getByText(/Lieu ajouté par/).closest('p')
  expect(ajout?.nextElementSibling).toHaveTextContent('Récit enrichi par Mathéo')
})

test('ajouté sur place, le crédit est plein ; à distance, il le dit et se fait discret', async () => {
  afficher()
  const credit = await screen.findByText(/Lieu ajouté par/)
  expect(credit.closest('p')).not.toHaveAttribute('data-distance')

  cleanup()
  api.fetchFiche.mockResolvedValue({ ...FICHE, ajoutADistance: true })
  afficher()
  const distant = await screen.findByText(/Lieu ajouté à distance par/)
  expect(distant).toHaveTextContent('Lieu ajouté à distance par Luna')
  expect(distant.closest('p')).toHaveAttribute('data-distance')
  // La ligne « Récit enrichi par » prend la même teinte que celle de l'ajout (Uriel, 05/10).
  expect(distant.closest('p')?.nextElementSibling).toHaveAttribute('data-distance')
})

test('« Envie d’y aller » bascule tout de suite', async () => {
  afficher()
  const signet = await screen.findByRole('button', { name: 'Envie d’y aller' })
  expect(signet).toHaveAttribute('aria-pressed', 'false')
  await userEvent.click(signet)
  expect(signet).toHaveAttribute('aria-pressed', 'true')
  expect(api.basculerEnvie).toHaveBeenCalledWith('a')
})

test('un lieu nu n’affiche aucune ligne vide', async () => {
  api.fetchFiche.mockResolvedValue({
    ...FICHE,
    photos: [],
    type: null,
    revendication: null,
    recitPar: [],
    faits: { epoque: null, annee: null },
    explorateurs: { nombre: 0, derniers: [] },
  })
  afficher()
  expect(await screen.findByText('Personne n’a encore foulé ce lieu')).toBeInTheDocument()
  expect(screen.queryByText(/Revendiqué par/)).toBeNull()
  expect(screen.queryByText(/siècle/)).toBeNull()
})

test('les rubriques remplies et le bivouac s’affichent, une rubrique vide non', async () => {
  api.fetchFiche.mockResolvedValue({
    ...FICHE,
    rubriques: { acces: 'Par le sentier', quand: null, bonASavoir: 'Pas de feu' },
    bivouacTolere: true,
  })
  afficher()
  expect(await screen.findByText('Par le sentier')).toBeInTheDocument()
  expect(screen.getByText('Pas de feu')).toBeInTheDocument()
  expect(screen.queryByText('Quand y aller')).not.toBeInTheDocument()
  expect(screen.getByText('Bivouac toléré')).toBeInTheDocument()
})

test('l’auteur seul a écrit : pas de ligne « Récit enrichi par » ; « Enrichir la fiche » appelle onEnrichir', async () => {
  api.fetchFiche.mockResolvedValue({ ...FICHE, recitPar: [{ id: 'l', nom: 'Luna', avatar: null }] })
  afficher()
  expect(await screen.findByText(/Lieu ajouté par/)).toBeInTheDocument()
  expect(screen.queryByText(/Récit enrichi par/)).not.toBeInTheDocument()
  await userEvent.click(screen.getByRole('button', { name: 'Enrichir la fiche' }))
  expect(onEnrichir).toHaveBeenCalled()
})

test('un lieu introuvable le dit', async () => {
  api.fetchFiche.mockResolvedValue(null)
  afficher()
  expect(await screen.findByText('Ce lieu n’existe pas ou n’est plus visible')).toBeInTheDocument()
})

test('si la base refuse l’envie, le signet revient et le dit', async () => {
  api.basculerEnvie.mockRejectedValueOnce(new Error('réseau'))
  afficher()
  const signet = await screen.findByRole('button', { name: 'Envie d’y aller' })
  await userEvent.click(signet)
  expect(await screen.findByRole('alert')).toHaveTextContent('L’envie n’a pas pu être enregistrée')
  expect(signet).toHaveAttribute('aria-pressed', 'false')
})

test('réagir à un lieu : un toucher sur la pastille applaudit, une fois par compte', async () => {
  afficher()
  const pastille = await screen.findByRole('button', { name: /Applaudir Château de Jonjeac \(2\)/ })
  // La base, après le geste : mon applaudissement compte.
  api.fetchCoeurs.mockResolvedValue({
    ...COEURS,
    emotions: { compte: { applaudir: 2, coeur: 1 }, mienne: 'applaudir' },
  })
  await userEvent.click(pastille)
  expect(api.reagirAuLieu).toHaveBeenCalledWith('a', 'applaudir')
  expect(
    await screen.findByRole('button', { name: /Applaudir Château de Jonjeac \(3\)/ }),
  ).toHaveAttribute('aria-pressed', 'true')
})

test('sous les crédits : féliciter ceux qui ont fait le lieu, et voir qui a réagi', async () => {
  afficher()
  const feliciter = await screen.findByRole('button', { name: /Féliciter Luna et Mathéo/ })
  await userEvent.click(feliciter)
  expect(api.reagirAuLieu).toHaveBeenCalledWith('a', 'applaudir')
  await userEvent.click(screen.getByRole('button', { name: /Kelpie et Aelis ont réagi/ }))
  expect(onCoeurs).toHaveBeenCalled()
})

test('sur son propre lieu, on lit ses réactions sans pouvoir réagir', async () => {
  api.fetchMoi.mockResolvedValue({ id: 'l', admin: false })
  afficher()
  const pastille = await screen.findByRole('button', { name: /2 réactions/ })
  await userEvent.click(pastille)
  expect(screen.queryByRole('button', { name: /Féliciter/ })).not.toBeInTheDocument()
  expect(api.reagirAuLieu).not.toHaveBeenCalled()
})

test('une revendication pour une Compagnie le dit, et mène à sa fiche', async () => {
  api.fetchFiche.mockResolvedValue({
    ...FICHE,
    revendication: {
      nom: 'LES LOUPS',
      moi: false,
      depuis: '2026-09-12T10:00:00Z',
      pourCompagnie: { id: 'f-lys', nom: 'Le Lys de Fer', couleur: '#5f6f86' },
    },
  })
  afficher()
  expect(await screen.findByRole('link', { name: 'Le Lys de Fer' })).toHaveAttribute(
    'href',
    '/compagnie/f-lys',
  )
})
