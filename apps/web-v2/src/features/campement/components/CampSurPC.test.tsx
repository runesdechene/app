/**
 * QUOI     — le Campement sur ordinateur : sans récit dans l'adresse, le camp ; avec, le récit en
 *            grand, ses flèches bornées au premier et au dernier, et « Retour au camp ».
 */
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, useLocation } from 'react-router'
import { expect, test, vi } from 'vitest'
import type { Recit } from '../api/lireCampement'
import { CampSurPC } from './CampSurPC'

vi.mock('./Camp', () => ({ Camp: () => <p>le camp</p> }))
vi.mock('./EnTete', () => ({ EnTete: () => null }))
vi.mock('./Recit', () => ({ Recit: ({ recit }: { recit: Recit }) => <h2>{recit.titre}</h2> }))

const recit = (id: string): Recit => ({
  id,
  quand: '2026-12-14T12:00:00Z',
  auteur: { id: 'a', nom: 'Luna', avatar: null },
  titre: `Récit ${id}`,
  seul: false,
  texte: null,
  photos: [],
  voix: null,
  video: null,
  emotion: null,
  evocation: null,
  emotions: { compte: {}, mienne: null },
  moi: false,
  sondage: null,
  enigme: null,
  lieu: null,
  zone: null,
})

function Adresse() {
  return <output>{useLocation().search}</output>
}

function ouvrir(adresse: string) {
  render(
    <MemoryRouter initialEntries={[adresse]}>
      <CampSurPC recits={[recit('r1'), recit('r2'), recit('r3')]} />
      <Adresse />
    </MemoryRouter>,
  )
}

test('sans récit dans l’adresse, le camp', () => {
  ouvrir('/campement')
  expect(screen.getByText('le camp')).toBeInTheDocument()
})

test('un récit ouvert passe à ses voisins, sans dépasser le dernier', async () => {
  ouvrir('/campement?recit=r2')
  await userEvent.click(screen.getByRole('button', { name: 'Récit suivant' }))
  expect(screen.getByRole('heading', { name: 'Récit r3' })).toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'Récit suivant' })).toBeDisabled()
  expect(screen.getByRole('button', { name: 'Récit précédent' })).toBeEnabled()
})

test('« Retour au camp » referme le récit', async () => {
  ouvrir('/campement?recit=r1')
  expect(screen.getByRole('button', { name: 'Récit précédent' })).toBeDisabled()
  await userEvent.click(screen.getByRole('button', { name: /Retour au camp/ }))
  expect(screen.getByText('le camp')).toBeInTheDocument()
  expect(screen.getByRole('status')).toHaveTextContent('')
})
