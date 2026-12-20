/**
 * QUOI     — le camp vu sans Fragment (tranche 4) : la scène se dessine sans lire le camp, la flèche
 *            porte un cadenas et ouvre la fenêtre « Plus loin, c'est le camp des Porteurs ».
 */
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { expect, test, vi } from 'vitest'
import { fetchCamp } from '../api/camp'
import { Scene } from './Scene'

vi.mock('../api/camp', () => ({ fetchCamp: vi.fn(), reagirAuFait: vi.fn() }))

test('sans Fragment, la flèche ouvre la fenêtre du visiteur sans lire le camp', async () => {
  render(
    <QueryClientProvider client={new QueryClient()}>
      <MemoryRouter>
        <Scene recits={[]} visiteur={{ porteurs: 396, avatars: [] }} />
      </MemoryRouter>
    </QueryClientProvider>,
  )
  expect(fetchCamp).not.toHaveBeenCalled()
  expect(screen.queryByRole('dialog')).toBeNull()

  await userEvent.click(screen.getByRole('button', { name: 'Aller au camp d’entraînement' }))
  expect(screen.getByRole('dialog', { name: 'Le camp des Porteurs' })).toBeTruthy()
  expect(screen.getByText(/Plus loin, c’est/)).toBeTruthy()
  expect(screen.getByRole('link', { name: 'Rejoindre la Confrérie' })).toBeTruthy()
  expect(screen.getByRole('button', { name: /J’ai déjà un Fragment/ })).toBeTruthy()

  await userEvent.click(screen.getByRole('button', { name: 'Fermer' }))
  expect(screen.queryByRole('dialog')).toBeNull()
})
