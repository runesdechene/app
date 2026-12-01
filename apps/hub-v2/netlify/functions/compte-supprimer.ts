// « Supprimer le compte » (fiche d'un compte, admin) : chez Shopify d'abord, dans le Hub ensuite.
// Sans « confirmer », rend seulement le bilan (mig 600) : ce qui protège le compte, sa connexion, son client
// Shopify. Si Shopify refuse (un client qui a des commandes), rien n'est supprimé dans le Hub : sinon la
// synchro recréerait la fiche. La base revérifie les protections au moment de supprimer.

import { exigerAdmin } from './lib/admin'

const SUPABASE_URL = process.env.VITE_SUPABASE_URL!
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY!
const BOUTIQUE = 'runes-de-chene.myshopify.com'

type Bilan = { bloque: string[]; connexion: boolean; shopify: number | null }

function json(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' },
  })
}

function rpc(nom: string, id: string) {
  return fetch(`${SUPABASE_URL}/rest/v1/rpc/${nom}`, {
    method: 'POST',
    headers: { 'apikey': SUPABASE_KEY, 'Authorization': `Bearer ${SUPABASE_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ p_id: id }),
  })
}

/** `null` quand le client n'est plus chez Shopify ; sinon la raison du refus. */
async function supprimerChezShopify(client: number): Promise<string | null> {
  const jeton = process.env.SHOPIFY_ACCESS_TOKEN
  if (!jeton) return 'L’accès à Shopify n’est pas configuré.'
  const r = await fetch(`https://${BOUTIQUE}/admin/api/2026-01/customers/${String(client)}.json`, {
    method: 'DELETE',
    headers: { 'X-Shopify-Access-Token': jeton },
  })
  if (r.ok || r.status === 404) return null
  if (r.status === 422) return 'Shopify refuse : ce client a sans doute des commandes. Tu peux le désabonner chez Shopify.'
  if (r.status === 401 || r.status === 403) return 'Le Hub n’a pas le droit de supprimer un client chez Shopify.'
  return `Shopify n’a pas répondu comme prévu (HTTP ${String(r.status)}).`
}

export default async function handler(request: Request) {
  if (request.method === 'OPTIONS') {
    return new Response(null, {
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'POST',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization',
      },
    })
  }
  if (request.method !== 'POST') return json({ error: 'Method not allowed' }, 405)

  const auth = await exigerAdmin(request)
  if ('error' in auth) return json({ error: auth.error }, auth.status)

  const corps = (await request.json().catch(() => ({}))) as { id?: unknown; confirmer?: unknown }
  if (typeof corps.id !== 'string' || !corps.id) return json({ error: 'Quel compte ?' }, 400)
  if (corps.id === auth.userId) return json({ error: 'Tu ne peux pas supprimer ton propre compte ici.' }, 409)

  try {
    const lu = await rpc('bilan_suppression_compte', corps.id)
    if (!lu.ok) return json({ error: 'Le compte n’a pas pu être examiné.' }, 500)
    const bilan = (await lu.json()) as Bilan | null
    if (!bilan) return json({ error: 'Compte introuvable' }, 404)
    if (corps.confirmer !== true) return json(bilan)
    if (bilan.bloque.length > 0) return json({ error: `Ce compte est protégé : ${bilan.bloque.join(', ')}.` }, 409)

    if (bilan.shopify !== null) {
      const refus = await supprimerChezShopify(bilan.shopify)
      if (refus) return json({ error: `${refus} Rien n’a été supprimé dans le Hub.` }, 409)
    }

    const fait = await rpc('supprimer_compte_du_hub', corps.id)
    if (!fait.ok) {
      console.error('compte-supprimer : la base a refusé, HTTP', fait.status)
      const debut = bilan.shopify === null ? 'La suppression a échoué.' : 'Supprimé chez Shopify, mais pas dans le Hub.'
      return json({ error: `${debut} Réessaie ; si cela persiste, signale-le.` }, 500)
    }
    return json({ ok: true })
  } catch {
    return json({ error: 'Unexpected error' }, 500)
  }
}

export const config = {
  path: '/.netlify/functions/compte-supprimer',
}
