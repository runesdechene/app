/**
 * QUOI     — toucher un portrait du coin du feu : l'anneau de braise (un récit pas encore vu) lit
 *            ses récits ; tout autre portrait ouvre ses Murmures, à côté du camp. Sous le mot d'un
 *            autre, un toucher sur la pastille applaudit ; sous le mien, elle se lit seulement.
 */
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, useLocation } from 'react-router'
import { expect, test, vi } from 'vitest'
import type { AuFeu } from '../api/lireCamp'
import { marquerRecitVu } from '../lib/recitsVus'
import { CoinDuFeu } from './CoinDuFeu'

const api = vi.hoisted(() => ({
  reagirAuMot: vi.fn(() => Promise.resolve()),
  fetchCamp: vi.fn(),
  poserMot: vi.fn(),
  retirerMot: vi.fn(),
  repondreAuMot: vi.fn(),
  repondreAuRegistre: vi.fn(),
  reagirAuFait: vi.fn(),
}))
vi.mock('../api/camp', () => api)

const au = (id: string, nom: string, recit: string | null): AuFeu => ({
  id,
  nom,
  avatar: null,
  vuA: null,
  enLigne: true,
  recit,
  recitTitre: null,
  recitSondage: false,
  mot: null,
  motVoix: null,
  reactions: [],
  emotions: { compte: {}, mienne: null },
  reponses: 0,
})

function Adresse() {
  return <p data-testid="adresse">{useLocation().search}</p>
}

function ouvrir(coin: AuFeu[]) {
  render(
    <QueryClientProvider client={new QueryClient()}>
      <MemoryRouter>
        <CoinDuFeu coin={coin} auCoin={coin.length} moi="moi" ajouter={null} />
        <Adresse />
      </MemoryRouter>
    </QueryClientProvider>,
  )
}

test('un portrait à l’anneau de braise lit ses récits', async () => {
  ouvrir([au('malo', 'Malo', 'r-neuf')])
  await userEvent.click(screen.getByRole('button', { name: 'Lire les récits de Malo' }))
  expect(screen.getByTestId('adresse').textContent).toBe('?conteur=malo')
})

test('sans récit, ou son récit déjà vu, le portrait ouvre ses Murmures', async () => {
  marquerRecitVu('r-vu')
  ouvrir([au('luna', 'Luna', null), au('tom', 'Tom', 'r-vu')])
  await userEvent.click(screen.getByRole('button', { name: 'Murmurer à Luna' }))
  expect(screen.getByTestId('adresse').textContent).toBe('?tchat=luna')
  await userEvent.click(screen.getByRole('button', { name: 'Murmurer à Tom' }))
  expect(screen.getByTestId('adresse').textContent).toBe('?tchat=tom')
})

test('un sondage seul se lit sous le nom, comme un récit', () => {
  ouvrir([
    { ...au('malo', 'Malo', 'r1'), recitTitre: 'Alésia ?', recitSondage: true },
    { ...au('luna', 'Luna', 'r2'), recitTitre: 'Le four à chaux' },
  ])
  expect(screen.getByText('demande « Alésia ? »')).toBeInTheDocument()
  expect(screen.getByText('a raconté « Le four à chaux »')).toBeInTheDocument()
})

test('mon propre portrait ne murmure pas', () => {
  ouvrir([au('moi', 'Uriel', null)])
  expect(screen.getByRole('button', { name: 'Uriel' })).toHaveProperty('disabled', true)
})

test('sous le mot d’un autre, un toucher applaudit ; sous le mien, rien à toucher', async () => {
  ouvrir([
    { ...au('luna', 'Luna', null), mot: 'lit Pline' },
    { ...au('moi', 'Uriel', null), mot: 'ici' },
  ])
  await userEvent.click(screen.getByRole('button', { name: /^Applaudir le mot de Luna/ }))
  expect(api.reagirAuMot).toHaveBeenCalledWith('luna', 'applaudir')
  expect(screen.queryByRole('button', { name: /^Applaudir le mot de Uriel/ })).toBeNull()
})

test('au-delà de huit, les six premiers seulement ; la ligne déplie le reste', async () => {
  ouvrir(Array.from({ length: 12 }, (_, i) => au(`p${String(i)}`, `Gens ${String(i)}`, null)))
  expect(screen.getAllByRole('listitem')).toHaveLength(6)
  await userEvent.click(screen.getByRole('button', { name: /et 6 autres au coin du feu/ }))
  expect(screen.getAllByRole('listitem')).toHaveLength(12)
})

test('à huit ou moins, tout le monde est là', () => {
  ouvrir(Array.from({ length: 8 }, (_, i) => au(`p${String(i)}`, `Gens ${String(i)}`, null)))
  expect(screen.getAllByRole('listitem')).toHaveLength(8)
  expect(screen.queryByRole('button', { name: /autres au coin du feu/ })).toBeNull()
})
