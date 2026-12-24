/**
 * QUOI     — un message du Registre et ses émotions : une par personne, qu'on retire ou qu'on change
 *            d'un appui long ; les mains du survol, à la place de l'heure, tant que je n'ai pas réagi ;
 *            le double toucher applaudit seulement ; on voit qui a réagi ; son propre message se touche
 *            aussi. Un appui long sur le message (un clic droit sur PC) ouvre les émotions et un menu ;
 *            sur le sien, le modifier (15 minutes) ou le supprimer ; retiré, il reste une ligne.
 *            L'équipe supprime le message d'un autre, ou sa seule photo.
 */
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { expect, test, vi } from 'vitest'
import type { CleReaction } from '@/shared/lib/emotions'
import type { Message, Personne } from '../api/lireRegistre'
import { LigneMessage } from './LigneMessage'
import emu from '@/assets/ui/reaction-emu.svg'

const moi = vi.hoisted(() => ({ admin: false }))
vi.mock('@/shared/hooks/useMoi', () => ({ useMoi: () => moi }))

const GAUTIER = { id: 'u2', nom: 'Gautier', avatar: null }
const KELPIE = { id: 'u9', nom: 'Kelpie', avatar: null }
const ASH = { id: 'u8', nom: 'Ash', avatar: null }

const PASTILLE = (n: number) =>
  `Applaudir le message de Gautier (${String(n)}), appui long pour une autre émotion`

// Les autres applaudissent ; ma réaction, si j'en ai une, s'ajoute à eux.
function message(autres: Personne[], mienne: CleReaction | null, moi = false): Message {
  const compte: Message['emotions']['compte'] = {}
  if (autres.length > 0) compte.applaudir = autres.length
  if (mienne) compte[mienne] = (compte[mienne] ?? 0) + 1
  return {
    id: 7,
    canal: 'general',
    texte: 'Belle balade hier.',
    modifie: false,
    quand: '2026-09-28T07:12:00Z',
    auteur: GAUTIER,
    moi,
    mentions: [],
    mentionneMoi: false,
    reactions: autres.map((p) => ({ ...p, emotion: 'applaudir' })),
    emotions: { compte, mienne },
    cite: null,
    repond: null,
    photo: null,
  }
}

const onModifier = vi.fn(() => Promise.resolve())
const onRetirer = vi.fn(() => Promise.resolve())
const onRetirerPhoto = vi.fn(() => Promise.resolve())
const onRepondre = vi.fn()

function monter(m: Message) {
  const onReagir = vi.fn()
  render(
    <QueryClientProvider client={new QueryClient()}>
      <MemoryRouter>
        <ul>
          <LigneMessage
            message={m}
            suite={false}
            fin
            onReagir={onReagir}
            onRepondre={onRepondre}
            onModifier={onModifier}
            onRetirer={onRetirer}
            onRetirerPhoto={onRetirerPhoto}
          />
        </ul>
      </MemoryRouter>
    </QueryClientProvider>,
  )
  return onReagir
}

test('ma réaction donnée : la pastille la retire ; les mains du survol n’apparaissent plus', async () => {
  const onReagir = monter(message([KELPIE], 'applaudir'))
  expect(screen.queryByRole('button', { name: 'Applaudir le message de Gautier' })).toBeNull()
  const pastille = screen.getByRole('button', { name: PASTILLE(2) })
  expect(pastille).toHaveAttribute('aria-pressed', 'true')
  await userEvent.click(pastille)
  expect(onReagir).toHaveBeenCalledWith(7, null)
})

test('déjà touché par d’autres, pas par moi : les mains du survol sont là', async () => {
  const onReagir = monter(message([KELPIE], null))
  await userEvent.click(screen.getByRole('button', { name: 'Applaudir le message de Gautier' }))
  expect(onReagir).toHaveBeenCalledWith(7, 'applaudir')
})

test('sans réaction encore, le bouton discret applaudit le premier', async () => {
  const onReagir = monter(message([], null))
  await userEvent.click(screen.getByRole('button', { name: 'Applaudir le message de Gautier' }))
  expect(onReagir).toHaveBeenCalledWith(7, 'applaudir')
  expect(screen.queryByRole('button', { name: /Voir qui a réagi/ })).toBeNull()
})

test('un appui long sur la pastille choisit une autre émotion, sans ouvrir le message', async () => {
  const onReagir = monter(message([KELPIE], null, true))
  fireEvent.contextMenu(screen.getByRole('button', { name: PASTILLE(1) }))
  expect(screen.queryByRole('button', { name: 'Supprimer' })).toBeNull()
  await userEvent.click(screen.getByRole('button', { name: 'ému' }))
  expect(onReagir).toHaveBeenCalledWith(7, 'emu')
  expect(screen.queryByRole('group', { name: 'Choisir une émotion' })).toBeNull()
})

test('au téléphone, un double toucher applaudit — il ne retire jamais', () => {
  const onReagir = monter(message([], null))
  const texte = screen.getByText('Belle balade hier.')
  fireEvent.pointerUp(texte, { pointerType: 'touch' })
  expect(onReagir).not.toHaveBeenCalled()
  fireEvent.pointerUp(texte, { pointerType: 'touch' })
  expect(onReagir).toHaveBeenCalledWith(7, 'applaudir')
})

test('déjà réagi : le double toucher ne fait rien', () => {
  const onReagir = monter(message([KELPIE], 'emu'))
  const texte = screen.getByText('Belle balade hier.')
  fireEvent.pointerUp(texte, { pointerType: 'touch' })
  fireEvent.pointerUp(texte, { pointerType: 'touch' })
  expect(onReagir).not.toHaveBeenCalled()
})

test('on voit qui a réagi : les portraits, puis la liste des noms vers leurs profils', async () => {
  monter(message([KELPIE, ASH], null))
  await userEvent.click(screen.getByRole('button', { name: 'Voir qui a réagi (2)' }))
  const liste = screen.getByRole('dialog', { name: 'Ils ont réagi' })
  expect(within(liste).getByRole('link', { name: /Kelpie/ })).toHaveAttribute(
    'href',
    '/messages/explorateur/u9',
  )
  expect(within(liste).getByRole('link', { name: /Ash/ })).toBeInTheDocument()
})

test('mon propre message se touche aussi (ça peut arriver)', async () => {
  const onReagir = monter(message([], null, true))
  await userEvent.click(screen.getByRole('button', { name: 'Applaudir le message de Gautier' }))
  expect(onReagir).toHaveBeenCalledWith(7, 'applaudir')
})

test('retiré : « Message retiré » à sa place, sans geste', () => {
  monter({ ...message([], null), texte: null })
  expect(screen.getByText('Message retiré')).toBeInTheDocument()
  expect(screen.queryByRole('button', { name: /Applaudir/ })).toBeNull()
})

test('modifié : ça se voit', () => {
  monter({ ...message([], null), modifie: true })
  expect(screen.getByText('(modifié)')).toBeInTheDocument()
})

test('mon message tout frais : je le modifie', async () => {
  monter({ ...message([], null, true), quand: new Date().toISOString() })
  fireEvent.contextMenu(screen.getByText('Belle balade hier.'))
  await userEvent.click(screen.getByRole('menuitem', { name: 'Modifier' }))
  const champ = screen.getByRole('textbox', { name: 'Ton message' })
  await userEvent.clear(champ)
  await userEvent.type(champ, 'Superbe balade hier.')
  await userEvent.click(screen.getByRole('button', { name: 'Enregistrer' }))
  expect(onModifier).toHaveBeenCalledWith(7, 'Superbe balade hier.')
})

test('passé quinze minutes, il ne se modifie plus mais se retire, après confirmation', async () => {
  monter(message([], null, true))
  fireEvent.contextMenu(screen.getByText('Belle balade hier.'))
  expect(screen.queryByRole('menuitem', { name: 'Modifier' })).toBeNull()
  await userEvent.click(screen.getByRole('menuitem', { name: 'Supprimer' }))
  expect(onRetirer).not.toHaveBeenCalled()
  await userEvent.click(screen.getByRole('button', { name: 'Retirer le message' }))
  expect(onRetirer).toHaveBeenCalledWith(7, null)
})

test('un appui long sur le message d’un autre ouvre les émotions, sans le modifier', async () => {
  const onReagir = monter(message([], null))
  fireEvent.contextMenu(screen.getByText('Belle balade hier.'))
  expect(screen.getByRole('menuitem', { name: 'Copier' })).toBeInTheDocument()
  expect(screen.queryByRole('menuitem', { name: 'Supprimer' })).toBeNull()
  await userEvent.click(screen.getByRole('button', { name: 'ému' }))
  expect(onReagir).toHaveBeenCalledWith(7, 'emu')
  expect(screen.queryByRole('group', { name: 'Choisir une émotion' })).toBeNull()
})

test('une réponse à un mot du coin du feu le cite, avec l’émotion qu’on y a mise', () => {
  monter({
    ...message([], null),
    cite: { auteur: 'u5', nom: 'Luna', texte: 'lit Pline', voix: null, emotion: 'emu' },
  })
  expect(screen.getByText('Luna')).toBeInTheDocument()
  expect(screen.getByText(/lit Pline/)).toBeInTheDocument()
  expect(document.querySelector(`img[src="${emu}"]`)).not.toBeNull()
})

test('mon mot du feu, parti au Registre : il le dit, et ne se modifie pas ici', () => {
  monter({
    ...message([], null, true),
    texte: 'En route pour Blandy',
    quand: new Date().toISOString(),
    cite: {
      auteur: GAUTIER.id,
      nom: 'Gautier',
      texte: 'En route pour Blandy',
      voix: null,
      emotion: null,
    },
  })
  expect(screen.getByText('mot du feu')).toBeInTheDocument()
  expect(screen.getAllByText('En route pour Blandy')).toHaveLength(1)
  fireEvent.contextMenu(screen.getByText('En route pour Blandy'))
  expect(screen.queryByRole('menuitem', { name: 'Modifier' })).toBeNull()
})

test('le menu d’un message y répond', async () => {
  monter(message([], null))
  fireEvent.contextMenu(screen.getByText('Belle balade hier.'))
  await userEvent.click(screen.getByRole('menuitem', { name: 'Répondre' }))
  expect(onRepondre).toHaveBeenCalledWith(expect.objectContaining({ id: 7 }))
})

test('une réponse cite le message, tel qu’il est maintenant', () => {
  monter({ ...message([], null), repond: { id: 3, nom: 'Luna', texte: null } })
  expect(screen.getByRole('button', { name: 'Voir le message de Luna' })).toHaveTextContent(
    'Luna Message retiré',
  )
})

test('une photo dans la bulle s’ouvre en grand, et se referme', async () => {
  const photo = 'https://x.supabase.co/storage/v1/object/public/place-images/places/u1/abc.webp'
  monter({ ...message([], null), photo })
  const vignette = screen.getByRole('button', { name: 'Voir la photo de Gautier' })
  expect(within(vignette).getByRole('presentation')).toHaveAttribute(
    'src',
    photo.replace('.webp', '_thumb.webp'),
  )
  await userEvent.click(vignette)
  expect(screen.getByRole('dialog', { name: 'Photo' })).toBeInTheDocument()
  await userEvent.click(screen.getByRole('button', { name: 'Fermer la photo' }))
  expect(screen.queryByRole('dialog', { name: 'Photo' })).toBeNull()
})

test('l’équipe supprime le message d’un autre', async () => {
  moi.admin = true
  monter(message([], null))
  fireEvent.contextMenu(screen.getByText('Belle balade hier.'))
  expect(screen.queryByRole('menuitem', { name: 'Modifier' })).toBeNull()
  await userEvent.click(screen.getByRole('menuitem', { name: 'Supprimer' }))
  await userEvent.click(screen.getByRole('button', { name: 'Retirer le message' }))
  expect(onRetirer).toHaveBeenCalledWith(7, null)
  moi.admin = false
})

test('la photo se retire seule, le texte reste ; une photo sans texte part avec le message', async () => {
  const photo = 'https://x.supabase.co/storage/v1/object/public/place-images/places/u1/abc.webp'
  monter({ ...message([], null, true), photo })
  fireEvent.contextMenu(screen.getByText('Belle balade hier.'))
  await userEvent.click(screen.getByRole('menuitem', { name: 'Retirer la photo' }))
  await userEvent.click(screen.getByRole('button', { name: 'Retirer la photo' }))
  expect(onRetirerPhoto).toHaveBeenCalledWith(7, photo)
})

test('une photo sans texte : pas de « Retirer la photo », on supprime le message', () => {
  const photo = 'https://x.supabase.co/storage/v1/object/public/place-images/places/u1/abc.webp'
  monter({ ...message([], null, true), texte: '', photo })
  fireEvent.contextMenu(screen.getByRole('button', { name: 'Voir la photo de Gautier' }))
  expect(screen.queryByRole('menuitem', { name: 'Retirer la photo' })).toBeNull()
  expect(screen.getByRole('menuitem', { name: 'Supprimer' })).toBeInTheDocument()
})
