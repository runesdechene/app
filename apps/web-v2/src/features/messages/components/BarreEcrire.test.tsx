/**
 * QUOI     — pendant l'envoi, le bouton tourne et ne renvoie pas ; le champ se vide une fois parti.
 */
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test, vi } from 'vitest'
import { BarreEcrire } from './BarreEcrire'

test('un second envoi pendant le premier ne part pas', async () => {
  let partir = () => {}
  const onEnvoyer = vi.fn(
    () =>
      new Promise<void>((r) => {
        partir = r
      }),
  )
  render(<BarreEcrire invite="Écrire" maximum={500} onEnvoyer={onEnvoyer} />)
  await userEvent.type(screen.getByRole('textbox'), 'Salut')
  const bouton = screen.getByRole('button', { name: 'Envoyer' })
  await userEvent.click(bouton)
  expect(bouton).toBeDisabled()
  expect(bouton).toHaveAttribute('aria-busy', 'true')
  await userEvent.type(screen.getByRole('textbox'), '{Enter}')
  expect(onEnvoyer).toHaveBeenCalledTimes(1)
  partir()
  await vi.waitFor(() => {
    expect(screen.getByRole('textbox')).toHaveValue('')
  })
  expect(bouton).not.toHaveAttribute('aria-busy')
})
