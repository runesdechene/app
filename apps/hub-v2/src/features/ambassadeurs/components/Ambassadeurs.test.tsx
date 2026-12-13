import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { vi } from 'vitest'
import { Ambassadeurs } from './Ambassadeurs'

const mockRpc = vi.hoisted(() => vi.fn())
vi.mock('@/shared/supabase/client', () => ({ supabase: { rpc: mockRpc } }))

const REPONSES: Record<string, unknown> = {
  hub_ambassadeurs: [{ id: 'u1', nom: 'Laure', avatar: null, role: 'egerie', fragments: 9 }],
  hub_comptes: { lignes: [{ id: 'u7', nom: 'Pierrick', email: 'pierrick@exemple.fr', avatar: null, fragments: 7 }] },
}

function monter() {
  mockRpc.mockImplementation((nom: string) => Promise.resolve({ data: REPONSES[nom] ?? null, error: null }))
  render(
    <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
      <Ambassadeurs />
    </QueryClientProvider>,
  )
}

test('chercher un compte puis le nommer ambassadeur', async () => {
  monter()
  await userEvent.type(await screen.findByRole('searchbox', { name: /Ajouter/ }), 'pier')
  const ligne = await screen.findByRole('listitem', { name: 'Pierrick' })
  await userEvent.click(within(ligne).getByRole('button', { name: 'Ambassadeur' }))
  expect(mockRpc).toHaveBeenCalledWith('hub_ambassadeur', { p_user: 'u7', p_role: 'ambassadeur' })
})

test('retirer une égérie', async () => {
  monter()
  const laure = await screen.findByRole('listitem', { name: 'Laure' })
  await userEvent.click(within(laure).getByRole('button', { name: 'Retirer' }))
  expect(mockRpc).toHaveBeenCalledWith('hub_retirer_ambassadeur', { p_user: 'u1' })
})
