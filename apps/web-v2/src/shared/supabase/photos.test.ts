/**
 * QUOI     — effacer une photo retire la grande et sa vignette, d'après son adresse publique ;
 *            une adresse d'ailleurs n'efface rien.
 */
import { expect, test, vi } from 'vitest'

const remove = vi.hoisted(() => vi.fn(() => Promise.resolve({ error: null })))
vi.mock('./client', () => ({ supabase: { storage: { from: () => ({ remove }) } } }))

import { effacerPhoto } from './photos'

test('la grande et sa vignette quittent le stockage', async () => {
  await effacerPhoto(
    'https://x.supabase.co/storage/v1/object/public/place-images/places/u1/abc.webp',
  )
  expect(remove).toHaveBeenCalledWith(['places/u1/abc.webp', 'places/u1/abc_thumb.webp'])
})

test('une adresse hors du seau n’efface rien', async () => {
  remove.mockClear()
  await effacerPhoto('https://ailleurs.fr/abc.webp')
  await effacerPhoto(
    'https://x.supabase.co/storage/v1/object/public/place-images/places/u1/../u2/a.webp',
  )
  expect(remove).not.toHaveBeenCalled()
})
