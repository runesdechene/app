/**
 * QUOI     — l'énigme d'un récit : on touche une réponse ; après, le verdict et la bonne
 *            réponse ; l'auteur ne répond pas.
 */
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test, vi } from 'vitest'
import { Enigme } from './Enigme'

const ENIGME = {
  question: 'Le carnyx ?',
  choix: ['On soufflait dedans', 'Une enseigne'],
  trouvee: 0,
}

test('on touche une réponse', async () => {
  const onRepondre = vi.fn()
  render(
    <Enigme
      enigme={{ ...ENIGME, maReponse: null, reponse: null }}
      auteur={false}
      onRepondre={onRepondre}
    />,
  )
  await userEvent.click(screen.getByRole('button', { name: 'Une enseigne' }))
  expect(onRepondre).toHaveBeenCalledWith('Une enseigne')
})

test('après une mauvaise réponse : pas cette fois, et plus de second essai', () => {
  render(
    <Enigme
      enigme={{ ...ENIGME, maReponse: 'Une enseigne', reponse: 'On soufflait dedans' }}
      auteur={false}
      onRepondre={vi.fn()}
    />,
  )
  expect(screen.getByText('Pas cette fois')).toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'Une enseigne' })).toBeDisabled()
})

test('l’auteur voit combien l’ont trouvée', () => {
  render(
    <Enigme
      enigme={{ ...ENIGME, trouvee: 3, maReponse: null, reponse: 'On soufflait dedans' }}
      auteur
      onRepondre={vi.fn()}
    />,
  )
  expect(screen.getByText('Énigme · trouvée par 3')).toBeInTheDocument()
})
