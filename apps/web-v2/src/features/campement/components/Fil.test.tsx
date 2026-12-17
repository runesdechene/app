/**
 * QUOI     — le Campement au téléphone : on arrive au camp, aucun récit dessus ; un récit de la
 *            semaine touché s'ouvre par son adresse (`?recit`), en plein écran.
 */
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, useLocation } from 'react-router'
import { expect, test, vi } from 'vitest'
import type { Recit } from '../api/lireCampement'
import type { Camp } from './Camp'
import { Fil } from './Fil'

vi.mock('./Camp', () => ({
  Camp: ({ onRevoir }: Parameters<typeof Camp>[0]) => (
    <button
      type="button"
      onClick={() => {
        onRevoir(1)
      }}
    >
      le second récit
    </button>
  ),
}))
vi.mock('./EnTete', () => ({ EnTete: () => null }))
vi.mock('./Recit', () => ({ Recit: () => <h2>un récit</h2> }))

const recit = (id: string) => ({ id }) as Recit

function Adresse() {
  return <output>{useLocation().search}</output>
}

test('le camp seul ; un récit touché s’ouvre par son adresse', async () => {
  render(
    <MemoryRouter initialEntries={['/campement']}>
      <Fil
        recits={[recit('r1'), recit('r2')]}
        nonLus={{ messages: 0, mentions: 0, canaux: {}, murmures: {} }}
      />
      <Adresse />
    </MemoryRouter>,
  )
  expect(screen.queryByRole('heading', { name: 'un récit' })).not.toBeInTheDocument()
  await userEvent.click(screen.getByRole('button', { name: 'le second récit' }))
  expect(screen.getByRole('status')).toHaveTextContent('?recit=r2')
})
