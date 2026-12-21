/**
 * QUOI     — le fil du camp : chaque genre de nouvelle se dit à sa façon, on vote au sondage sur
 *            place, on n'applaudit pas sa propre nouvelle, et le surplus se déplie. Qui est là :
 *            toucher quelqu'un dans la liste ouvre ses Murmures.
 */
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { ReactNode } from 'react'
import { MemoryRouter, useLocation } from 'react-router'
import { expect, test, vi } from 'vitest'
import { voter } from '../api/campement'
import type { Nouvelle } from '../api/lireCamp'
import type { Recit } from '../api/lireCampement'
import { lignesDuFil } from '../lib/fil'
import { Presence } from './Presence'
import { VieDuCamp } from './VieDuCamp'

vi.mock('../api/campement', () => ({
  voter: vi.fn(() => Promise.resolve()),
  reagirAuRecit: vi.fn(),
  repondreEnigme: vi.fn(),
  retirer: vi.fn(),
}))
vi.mock('../api/camp', () => ({ fetchCamp: vi.fn(), reagirAuFait: vi.fn() }))
vi.mock('@/shared/hooks/useMoi', () => ({ useMoi: () => ({ id: 'moi' }) }))

const nouvelle = (fait: string, autres: Partial<Nouvelle>): Nouvelle => ({
  fait,
  genre: 'decouvertes',
  quand: new Date().toISOString(),
  qui: { id: 'tom', nom: 'Tom', avatar: null },
  sujet: null,
  nombre: 12,
  lieu: null,
  region: null,
  images: [],
  emotions: { compte: {}, mienne: null },
  ...autres,
})

function Adresse() {
  return <output>{useLocation().search}</output>
}

function ouvrir(contenu: ReactNode) {
  render(
    <QueryClientProvider client={new QueryClient()}>
      <MemoryRouter>
        {contenu}
        <Adresse />
      </MemoryRouter>
    </QueryClientProvider>,
  )
}

test('chaque nouvelle se dit à sa façon ; pas de bouton sur la mienne', () => {
  const nouvelles = [
    nouvelle('a', { genre: 'ajout', sujet: 'Blandy', lieu: 'l1', images: ['https://x/a.webp'] }),
    nouvelle('b', {}),
    nouvelle('c', { genre: 'fragment', sujet: 'Jeanne de Flandre' }),
    nouvelle('d', {
      genre: 'lieux',
      sujet: 'Vaux',
      nombre: 100,
      qui: { id: 'moi', nom: 'Uriel', avatar: null },
    }),
  ]
  ouvrir(<VieDuCamp lignes={lignesDuFil(nouvelles, [])} onOuvrir={vi.fn()} />)
  expect(screen.getByRole('link', { name: 'Blandy' })).toHaveAttribute('href', '/campement/lieu/l1')
  expect(screen.getByText('12 lieux')).toBeInTheDocument()
  expect(screen.getByText(/rejoint les Porteurs/)).toBeInTheDocument()
  expect(screen.getByText(/a découvert son 100ᵉ lieu/)).toBeInTheDocument()
  expect(screen.getAllByRole('button', { name: /^Applaudir Tom/ })).toHaveLength(3)
  expect(screen.queryByRole('button', { name: /^Applaudir Uriel/ })).toBeNull()
})

const avecSondage = (quand: string) =>
  ({
    id: 's1',
    quand,
    auteur: { id: 'tom', nom: 'Tom', avatar: null },
    photos: [] as string[],
    sondage: {
      question: 'Quel peuple ?',
      choix: ['Les Arvernes', 'Les Éduens'],
      officiel: false,
      monVote: null,
      votants: 3,
      voix: null,
    },
  }) as Recit

test('on vote au sondage sans quitter le fil', async () => {
  const recit = avecSondage(new Date().toISOString())
  ouvrir(<VieDuCamp lignes={lignesDuFil([], [recit])} onOuvrir={vi.fn()} />)
  await userEvent.click(screen.getByRole('button', { name: 'Les Éduens' }))
  expect(voter).toHaveBeenCalledWith('s1', 2)
})

test('au-delà de huit, le reste se déplie', async () => {
  const nouvelles = Array.from({ length: 12 }, (_, i) => nouvelle(String(i), {}))
  ouvrir(<VieDuCamp lignes={lignesDuFil(nouvelles, [])} onOuvrir={vi.fn()} />)
  expect(screen.getAllByRole('listitem')).toHaveLength(8)
  await userEvent.click(screen.getByRole('button', { name: 'Voir toute l’activité' }))
  expect(screen.getAllByRole('listitem')).toHaveLength(12)
})

test('un sondage reste en tête du fil, même plus ancien que les nouvelles', () => {
  const nouvelles = Array.from({ length: 12 }, (_, i) => nouvelle(String(i), {}))
  const hier = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString()
  ouvrir(<VieDuCamp lignes={lignesDuFil(nouvelles, [avecSondage(hier)])} onOuvrir={vi.fn()} />)
  expect(screen.getAllByRole('listitem')).toHaveLength(9)
  expect(screen.getAllByRole('listitem')[0]).toHaveTextContent('Quel peuple ?')
})

test('toucher quelqu’un dans « Qui est là » ouvre ses Murmures, pas les miens', async () => {
  const presents = [
    { id: 'moi', nom: 'Uriel', avatar: null, enLigne: true, vuA: null },
    { id: 'luna', nom: 'Luna', avatar: null, enLigne: false, vuA: null },
  ]
  ouvrir(<Presence presents={presents} enLigne={1} passes={2} />)
  await userEvent.click(screen.getByRole('button', { name: /1 en ligne/ }))
  expect(screen.getByRole('button', { name: 'Uriel' })).toBeDisabled()
  await userEvent.click(screen.getByRole('button', { name: 'Murmurer à Luna' }))
  expect(screen.getByRole('status')).toHaveTextContent('?tchat=luna')
})
