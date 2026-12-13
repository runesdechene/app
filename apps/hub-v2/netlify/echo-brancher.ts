// Le serveur d'Écho branché sur le Hub : le réglage de Runes de Chêne, et le retrait de l'accord tel que le Hub
// l'écrit (la fiche users, puis Shopify, pour que la boutique cesse aussi ses envois). Importé par chaque fonction
// d'Écho de missives/ ; rangé hors de missives/ et de functions/, puisque ce n'est pas une fonction.

import { brancherServeur } from '@runesdechene/echo/serveur'
import { REGLAGE } from '../src/echo.reglage'
import { colonnesAccord } from './functions/lib/accord'
import { supabase } from './functions/lib/rest'
import { desabonnerChezShopify } from './functions/lib/shopify'

brancherServeur(REGLAGE, {
  async retirerAccord(personne, le, porte) {
    const r = await supabase(`users?id=eq.${encodeURIComponent(personne)}`, {
      method: 'PATCH',
      body: JSON.stringify(colonnesAccord({ accord: false, le, porte })),
    })
    if (!r.ok) return false
    await desabonnerChezShopify(personne, le)
    return true
  },
})
