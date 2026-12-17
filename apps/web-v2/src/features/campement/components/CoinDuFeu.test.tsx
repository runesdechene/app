/**
 * QUOI     — toucher un portrait du coin du feu : l'anneau de braise (un récit pas encore vu) lit
 *            ses récits ; tout autre portrait ouvre ses Murmures, à côté du camp.
 */
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, useLocation } from 'react-router'
import { expect, test } from 'vitest'
import type { AuFeu } from '../api/lireCamp'
import { marquerRecitVu } from '../lib/recitsVus'
import { CoinDuFeu } from './CoinDuFeu'

const au = (id: string, nom: string, recit: string | null): AuFeu => ({
  id,
  nom,
  avatar: null,
  vuA: null,
  enLigne: true,
  recit,
  recitTitre: null,
  mot: null,
  motVoix: null,
  reactions: [],
  reponses: 0,
})

function Adresse() {
  return <p data-testid="adresse">{useLocation().search}</p>
}

function ouvrir(coin: AuFeu[]) {
  render(
    <MemoryRouter>
      <CoinDuFeu coin={coin} auCoin={coin.length} moi="moi" ajouter={null} />
      <Adresse />
    </MemoryRouter>,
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

test('mon propre portrait ne murmure pas', () => {
  ouvrir([au('moi', 'Uriel', null)])
  expect(screen.getByRole('button', { name: 'Uriel' })).toHaveProperty('disabled', true)
})
