/**
 * QUOI     — « Un récit » ne s'ouvre qu'aux Porteurs : sans Fragment, la porte porte un cadenas.
 */
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { vi } from 'vitest'
import { Decouverte } from './Decouverte'

const camp = vi.hoisted((): { campement: { porteur: boolean } | undefined } => ({
  campement: undefined,
}))
vi.mock('../hooks/useCampement', () => ({ useCampement: () => camp }))

function ouvrir() {
  render(
    <MemoryRouter>
      <Decouverte onFermer={() => undefined} />
    </MemoryRouter>,
  )
  return screen.getByRole('button', { name: /un récit/i })
}

test('sans Fragment, la porte du récit est fermée', () => {
  camp.campement = { porteur: false }
  expect(ouvrir()).toBeDisabled()
  expect(screen.getByText(/réservé aux porteurs/i)).toBeInTheDocument()
})

test('un Porteur ouvre la porte du récit', () => {
  camp.campement = { porteur: true }
  expect(ouvrir()).toBeEnabled()
  expect(screen.queryByText(/réservé aux porteurs/i)).toBeNull()
})
