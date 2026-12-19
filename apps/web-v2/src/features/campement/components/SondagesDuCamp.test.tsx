/**
 * QUOI     — les sondages du camp : la rubrique reste même vide ; un sondage officiel est signé
 *            Runes de Chêne, celui d'un Porteur de son nom ; une carte ouvre son récit.
 */
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { expect, test, vi } from 'vitest'
import type { Recit } from '../api/lireCampement'
import { SondagesDuCamp } from './SondagesDuCamp'

vi.mock('./Camp', () => ({ PARTAGER: '/campement/partager' }))

const recit = (id: string, question: string | null, officiel = false): Recit => ({
  id,
  quand: '2026-12-18T12:00:00Z',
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
  sondage:
    question === null
      ? null
      : { question, choix: [], officiel, monVote: null, votants: 3, voix: null },
  enigme: null,
  lieu: null,
  zone: null,
})

function afficher(recits: Recit[], onOuvrir = vi.fn()) {
  render(
    <MemoryRouter>
      <SondagesDuCamp recits={recits} onOuvrir={onOuvrir} />
    </MemoryRouter>,
  )
  return onOuvrir
}

test('sans sondage, la rubrique invite à lancer le sien', () => {
  afficher([recit('r1', null)])
  expect(screen.getByText(/Personne n’a encore posé de question/)).toBeInTheDocument()
  expect(screen.getByRole('link', { name: 'Lancer le tien' })).toHaveAttribute(
    'href',
    '/campement/partager?sondage',
  )
})

test('l’officiel est signé Runes de Chêne, l’autre de son auteur ; une carte ouvre son récit', async () => {
  const onOuvrir = afficher([
    recit('r1', null),
    recit('r2', 'Quel peuple ?', true),
    recit('r3', 'Alésia ?'),
  ])
  const officiel = within(screen.getByRole('button', { name: /Quel peuple/ }))
  expect(officiel.getByText('Runes de Chêne')).toBeInTheDocument()
  expect(officiel.getByText('Officiel')).toBeInTheDocument()
  const membre = screen.getByRole('button', { name: /Alésia/ })
  expect(within(membre).getByText('Luna')).toBeInTheDocument()
  expect(within(membre).queryByText('Officiel')).toBeNull()
  await userEvent.click(membre)
  expect(onOuvrir).toHaveBeenCalledWith(2) // son rang parmi tous les récits
})
