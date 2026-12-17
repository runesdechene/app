/**
 * QUOI     — qui écrit dans un canal du Registre, et de quoi dire que j'écris (migration 640).
 * POURQUOI — un signal reçu vaut quelques secondes : qui se tait s'efface seul. Le mien part au plus
 *            toutes les deux secondes pendant que je tape : assez pour rester affiché, sans inonder.
 */
import { useEffect, useRef, useState } from 'react'
import { useMoi } from '@/shared/hooks/useMoi'
import { direQueJEcris, ecouterQuiEcrit } from '../api/ecrit'
import type { Canal } from '../api/lireRegistre'

const AFFICHE_MS = 4000
const RYTHME_MS = 2000

export function useQuiEcrit(canal: Canal) {
  const moi = useMoi()?.id
  // Qui écrit, et jusqu'à quand on l'affiche.
  const [ecrivent, setEcrivent] = useState<Record<string, number>>({})

  useEffect(
    () =>
      ecouterQuiEcrit(canal, (id) => {
        setEcrivent((e) => ({ ...e, [id]: Date.now() + AFFICHE_MS }))
      }),
    [canal],
  )

  // Le premier qui se tait s'efface à son heure ; les autres attendent la leur.
  useEffect(() => {
    const fins = Object.values(ecrivent)
    if (fins.length === 0) return
    const minuteur = setTimeout(
      () => {
        setEcrivent((e) => Object.fromEntries(Object.entries(e).filter(([, f]) => f > Date.now())))
      },
      Math.min(...fins) - Date.now(),
    )
    return () => {
      clearTimeout(minuteur)
    }
  }, [ecrivent])

  const dernierEnvoi = useRef(0)
  return {
    ecrivent: Object.keys(ecrivent),
    jEcris: () => {
      const maintenant = Date.now()
      if (!moi || maintenant - dernierEnvoi.current < RYTHME_MS) return
      dernierEnvoi.current = maintenant
      direQueJEcris(canal, moi)
    },
  }
}
