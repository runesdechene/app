import { expect, test } from 'vitest'
import { refusVideo } from './video'

test('une vidéo d’un autre format, ou trop lourde, est refusée avant d’être lue', async () => {
  expect(await refusVideo(new File(['x'], 'a.avi', { type: 'video/x-msvideo' }))).toMatch(/format/)
  const lourde = new File(['x'], 'a.mp4', { type: 'video/mp4' })
  Object.defineProperty(lourde, 'size', { value: 60 * 1024 * 1024 })
  expect(await refusVideo(lourde)).toMatch(/lourde/)
})
