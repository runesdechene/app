/**
 * QUOI     — les écrans visibles pour l'onglet actif : le sien, la carte (toujours derrière), et sur
 *            ordinateur le fond de page choisi (`campSurPC` : le Campement, sinon la carte).
 * POURQUOI — sur PC, le fond est la carte ou le Campement, et seuls leurs deux onglets en changent : le
 *            Codex, les Messages, le Profil, un murmure s'ouvrent dans le tiroir par-dessus le fond
 *            choisi (Uriel, 21/12 : « on doit toujours rester sur le fond de page actif »). Au camp, le
 *            tiroir montre les Messages (maquette PC, 14/12).
 */
import { useState } from 'react'
import type { TabId } from '../navigation/tabs'

export function useEcransVisibles(actif: TabId | null, surOrdinateur: boolean) {
  const [camp, setCamp] = useState(actif !== 'carte') // le camp par défaut (Uriel, 21/12)
  if (actif === 'campement' && !camp) setCamp(true)
  if (actif === 'carte' && camp) setCamp(false)
  const campSurPC = surOrdinateur && camp
  const visible = (id: TabId) =>
    id === actif ||
    id === 'carte' ||
    (campSurPC && id === 'campement') ||
    (campSurPC && actif === 'campement' && id === 'messages')
  return { visible, campSurPC }
}
