// « Aligner Shopify sur le Hub » (page Synchro Shopify, admin) : un refus noté dans le Hub (rebond, désabonnement)
// doit valoir aussi chez Shopify, sinon ses propres e-mails continuent de partir. Un sens seulement : jamais un
// accord, que la personne donne elle-même. Sans « confirmer », rend le nombre de clients à désabonner ; avec,
// en désabonne un lot (rappeler jusqu'à « restant : 0 », la limite de temps d'une fonction ne tient pas tout).

import { exigerAdmin } from './lib/admin'
import { desabonnerClient, encoreAbonnes } from './lib/shopify'

const SUPABASE_URL = process.env.VITE_SUPABASE_URL!
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY!
const TAILLE_DU_LOT = 25

type Refus = { shopify_customer_id: number; accord_nouvelles_le: string }

function json(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' },
  })
}

/** Les refus du Hub dont la fiche est reliée à un client Shopify. */
async function refusDuHub(): Promise<Refus[]> {
  const filtre = 'accord_nouvelles=eq.false&accord_nouvelles_porte=in.(rebond,desabonnement)&shopify_customer_id=not.is.null'
  const r = await fetch(`${SUPABASE_URL}/rest/v1/users?select=shopify_customer_id,accord_nouvelles_le&${filtre}&limit=1000`, {
    headers: { 'apikey': SUPABASE_KEY, 'Authorization': `Bearer ${SUPABASE_KEY}` },
  })
  if (!r.ok) throw new Error('lecture des refus')
  return (await r.json()) as Refus[]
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

  const corps = (await request.json().catch(() => ({}))) as { confirmer?: unknown }

  try {
    const refus = await refusDuHub()
    const abonnes = await encoreAbonnes(refus.map((u) => u.shopify_customer_id))
    const aFaire = refus.filter((u) => abonnes.has(u.shopify_customer_id))
    if (corps.confirmer !== true) return json({ restant: aFaire.length })

    let echecs = 0
    for (const u of aFaire.slice(0, TAILLE_DU_LOT)) {
      if (!(await desabonnerClient(u.shopify_customer_id, u.accord_nouvelles_le))) echecs++
    }
    const traites = Math.min(aFaire.length, TAILLE_DU_LOT)
    return json({ traites: traites - echecs, echecs, restant: aFaire.length - traites + echecs })
  } catch {
    return json({ error: 'Unexpected error' }, 500)
  }
}

export const config = {
  path: '/.netlify/functions/shopify-aligner',
}
