import { describe, expect, it } from 'vitest'
import { choisir, lesPlusDonnees, lireEmotions, total } from './emotions'

describe('les émotions reçues', () => {
  it('se lisent depuis la base, sans clé inconnue', () => {
    expect(lireEmotions({ applaudir: 3, emu: 1, inconnue: 9 }, 'emu')).toEqual({
      compte: { applaudir: 3, emu: 1 },
      mienne: 'emu',
    })
    expect(lireEmotions({}, null)).toEqual({ compte: {}, mienne: null })
  })

  it('suivent mon choix : je change, je retire', () => {
    const avant = lireEmotions({ applaudir: 2 }, 'applaudir')
    const change = choisir(avant, 'emu')
    expect(change).toEqual({ compte: { applaudir: 1, emu: 1 }, mienne: 'emu' })
    expect(total(choisir(change, null))).toBe(1)
  })

  it('montrent les plus données d’abord, trois au plus', () => {
    const e = lireEmotions({ merci: 1, applaudir: 4, emu: 2, triste: 1 }, null)
    expect(lesPlusDonnees(e)).toEqual(['applaudir', 'emu', 'triste'])
  })
})
