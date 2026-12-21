/**
 * QUOI     — le sondage d'un récit : avant de voter, pas de parts ; on touche un choix, son rang
 *            part (1 à n) ; après, chaque choix montre sa part et le sien est marqué.
 */
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test, vi } from 'vitest'
import { Sondage } from './Sondage'

const SONDAGE = { question: 'Prochaine veillée ?', choix: ['Carnac', 'Bibracte'], officiel: false }

test('avant de voter, on touche un choix', async () => {
  const onVoter = vi.fn()
  render(
    <Sondage sondage={{ ...SONDAGE, monVote: null, votants: 0, voix: null }} onVoter={onVoter} />,
  )
  expect(screen.queryByText(/%/)).toBeNull()
  await userEvent.click(screen.getByRole('button', { name: /Bibracte/ }))
  expect(onVoter).toHaveBeenCalledWith(2)
})

test('après, les parts se voient et mon vote est marqué', () => {
  render(
    <Sondage sondage={{ ...SONDAGE, monVote: 1, votants: 4, voix: [3, 1] }} onVoter={vi.fn()} />,
  )
  expect(screen.getByRole('button', { name: /Carnac/ })).toHaveAttribute('aria-pressed', 'true')
  expect(screen.getByText('75 %')).toBeInTheDocument()
  expect(screen.getByText('25 %')).toBeInTheDocument()
  expect(screen.getByText('« Carnac » mène, et tu en es.')).toBeInTheDocument()
})

test('sur parchemin, les voix passent au pied de la bulle : ni clin d’œil ni nombre ici', () => {
  render(
    <Sondage
      sondage={{ ...SONDAGE, monVote: 1, votants: 4, voix: [3, 1] }}
      onVoter={vi.fn()}
      surParchemin
    />,
  )
  expect(screen.getByText('75 %')).toBeInTheDocument()
  expect(screen.queryByText(/mène/)).toBeNull()
  expect(screen.queryByText('4 voix')).toBeNull()
})
