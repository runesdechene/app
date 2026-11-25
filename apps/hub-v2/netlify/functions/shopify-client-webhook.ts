// Webhooks Shopify des clients. Deux formats arrivent à la même adresse :
//   customers/create et customers/update : le client, sans son accord (retiré par l'API 2025-01) ;
//   customers_email_marketing_consent/update : l'accord seul, avec `customer_id` et `email_address`.
// Les deux partent ensemble à l'inscription, dans n'importe quel ordre : chacun crée la fiche si elle
// manque. Pour l'accord, le choix le plus récent gagne entre Shopify et le Hub (lib/accord.ts).
// Signature HMAC obligatoire, comme shopify-order-webhook.

import { appliquerAccord, choixDeShopify, colonnesAccord, type Porte } from './lib/accord'
import { signatureShopifyValide } from './lib/shopify'

const SUPABASE_URL = process.env.VITE_SUPABASE_URL!
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY!
const SHOPIFY_SECRET = process.env.SHOPIFY_WEBHOOK_SECRET || process.env.SHOPIFY_CLIENT_SECRET!

type Message = {
  id?: number
  customer_id?: number
  email?: string | null
  email_address?: string | null
  first_name?: string | null
  last_name?: string | null
  email_marketing_consent?: { state?: string; consent_updated_at?: string | null } | null
}

type Fiche = {
  id: string
  first_name: string | null
  account_source: string | null
  created_at: string
  accord_nouvelles: boolean
  accord_nouvelles_le: string | null
}

const SANS_NOM = 'Client Shopify'
const UNE_HEURE = 60 * 60 * 1000

function json(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json' } })
}

function supabase(chemin: string, init: RequestInit = {}) {
  return fetch(`${SUPABASE_URL}/rest/v1/${chemin}`, {
    ...init,
    headers: { 'apikey': SUPABASE_KEY, 'Authorization': `Bearer ${SUPABASE_KEY}`, 'Content-Type': 'application/json', ...init.headers },
  })
}

async function trouverFiche(client: number, email: string): Promise<Fiche | undefined> {
  // Par le client Shopify d'abord : une centaine de fiches gardent un e-mail en casse mixte.
  const colonnes = 'select=id,first_name,account_source,created_at,accord_nouvelles,accord_nouvelles_le&limit=1'
  const parClient = await (await supabase(`users?shopify_customer_id=eq.${String(client)}&${colonnes}`)).json() as Fiche[]
  return parClient[0]
    ?? (await (await supabase(`users?email_address=eq.${encodeURIComponent(email)}&${colonnes}`)).json() as Fiche[])[0]
}

/** Écrit la fiche puis la relit : l'autre message, ou le stand, a pu la créer au même instant. */
async function creerFiche(client: number, email: string, nom: string): Promise<Fiche | undefined> {
  const r = await supabase('users?on_conflict=id', {
    method: 'POST',
    headers: { 'Prefer': 'resolution=ignore-duplicates,return=minimal' },
    body: JSON.stringify({
      id: `shopify-${String(client)}`,
      email_address: email,
      first_name: nom || SANS_NOM,
      shopify_customer_id: client,
      account_source: 'shopify',
      is_active: true,
      role: 'user',
      rank: '',
      biography: '',
    }),
  })
  if (!r.ok) {
    console.error('shopify-client-webhook : fiche refusée, HTTP', r.status)
    return undefined
  }
  return trouverFiche(client, email)
}

/**
 * Une fiche née de Shopify avec son accord (à une heure près, ou après lui si le message a traîné) est une
 * inscription du site : elle entre dans la Bienvenue. Sur une fiche plus ancienne, c'est un changement.
 */
function porteDe(fiche: Fiche, le: string): Porte {
  const nouvelle = fiche.account_source === 'shopify' && fiche.accord_nouvelles_le === null
    && Date.parse(fiche.created_at) >= Date.parse(le) - UNE_HEURE
  return nouvelle ? 'site' : 'shopify'
}

/** Ce que le message change à la fiche : l'accord, et le prénom quand l'accord l'a créée sans. */
function changements(fiche: Fiche, message: Message, nom: string) {
  const recu = choixDeShopify(message.email_marketing_consent, new Date().toISOString())
  const choix = appliquerAccord(
    { accord: fiche.accord_nouvelles, le: fiche.accord_nouvelles_le },
    { ...recu, porte: recu.le ? porteDe(fiche, recu.le) : 'shopify' },
  )
  return {
    ...(choix ? colonnesAccord(choix) : {}),
    ...(nom && fiche.first_name === SANS_NOM ? { first_name: nom } : {}),
  }
}

export default async function handler(request: Request) {
  if (request.method !== 'POST') return json({ error: 'Method not allowed' }, 405)
  if (!SHOPIFY_SECRET) return json({ error: 'Webhook secret not configured' }, 500)

  const corps = await request.text()
  const signature = request.headers.get('x-shopify-hmac-sha256')
  if (!signature) return json({ error: 'Missing HMAC signature' }, 401)
  if (!signatureShopifyValide(corps, signature, SHOPIFY_SECRET)) return json({ error: 'Invalid HMAC signature' }, 401)

  let message: Message
  try {
    message = JSON.parse(corps) as Message
  } catch {
    return json({ error: 'Invalid JSON' }, 400)
  }
  const client = message.customer_id ?? message.id
  const email = (message.email_address ?? message.email)?.trim().toLowerCase()
  if (!client || !email) return json({ ok: true, ignore: 'sans e-mail' }) // 200 : Shopify ne relance pas
  const nom = [message.first_name, message.last_name].filter(Boolean).join(' ')

  try {
    const fiche = await trouverFiche(client, email) ?? await creerFiche(client, email, nom)
    if (!fiche) return json({ ok: false }, 500)

    const maj = changements(fiche, message, nom)
    if (Object.keys(maj).length === 0) return json({ ok: true })
    const r = await supabase(`users?id=eq.${encodeURIComponent(fiche.id)}`, { method: 'PATCH', body: JSON.stringify(maj) })
    if (!r.ok) console.error('shopify-client-webhook : mise à jour refusée, HTTP', r.status)
    return json({ ok: r.ok }, r.ok ? 200 : 500)
  } catch {
    return json({ error: 'Unexpected error' }, 500)
  }
}

export const config = {
  path: '/.netlify/functions/shopify-client-webhook',
}
