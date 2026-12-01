// Ce que les fonctions partagent avec Shopify : la signature des webhooks, et le désabonnement côté boutique.

import crypto from 'crypto'

/** La signature HMAC que Shopify pose sur chaque webhook, comparée en temps constant. */
export function signatureShopifyValide(corps: string, signature: string, secret: string): boolean {
  const attendu = Buffer.from(crypto.createHmac('sha256', secret).update(corps).digest('base64'))
  const recu = Buffer.from(signature)
  // Des longueurs différentes sont déjà un refus (timingSafeEqual les rejette).
  return attendu.length === recu.length && crypto.timingSafeEqual(attendu, recu)
}

const BOUTIQUE = 'runes-de-chene.myshopify.com'

/** Ce client Shopify cesse de recevoir le marketing de la boutique. `false` si Shopify refuse. */
export async function desabonnerClient(client: number, le: string): Promise<boolean> {
  const jeton = process.env.SHOPIFY_ACCESS_TOKEN
  if (!jeton) return false
  const maj = await fetch(`https://${BOUTIQUE}/admin/api/2026-01/customers/${String(client)}.json`, {
    method: 'PUT',
    headers: { 'X-Shopify-Access-Token': jeton, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      customer: { id: client, email_marketing_consent: { state: 'unsubscribed', opt_in_level: 'single_opt_in', consent_updated_at: le } },
    }),
  })
  if (!maj.ok) console.error('desabonnerClient : Shopify a refusé, HTTP', maj.status)
  return maj.ok
}

/** Les clients de cette liste qui sont encore abonnés chez Shopify (au plus 250 par appel de Shopify). */
export async function encoreAbonnes(clients: number[]): Promise<Set<number>> {
  const jeton = process.env.SHOPIFY_ACCESS_TOKEN
  const abonnes = new Set<number>()
  if (!jeton) return abonnes
  for (let i = 0; i < clients.length; i += 100) {
    const ids = clients.slice(i, i + 100).join(',')
    const r = await fetch(`https://${BOUTIQUE}/admin/api/2026-01/customers.json?ids=${ids}&fields=id,email_marketing_consent&limit=250`, {
      headers: { 'X-Shopify-Access-Token': jeton },
    })
    if (!r.ok) throw new Error(`Shopify a refusé la lecture (HTTP ${String(r.status)})`)
    const { customers } = (await r.json()) as { customers: { id: number; email_marketing_consent?: { state?: string } | null }[] }
    for (const c of customers) if (c.email_marketing_consent?.state === 'subscribed') abonnes.add(c.id)
  }
  return abonnes
}

/** Le client Shopify relié à cette fiche cesse de recevoir le marketing de la boutique. Sans lien : rien. */
export async function desabonnerChezShopify(userId: string, le: string): Promise<void> {
  const url = process.env.VITE_SUPABASE_URL
  const cle = process.env.SUPABASE_SERVICE_ROLE_KEY ?? ''
  const r = await fetch(`${url}/rest/v1/users?id=eq.${encodeURIComponent(userId)}&select=shopify_customer_id`, {
    headers: { 'apikey': cle, 'Authorization': `Bearer ${cle}` },
  })
  const client = ((await r.json()) as { shopify_customer_id: number | null }[])[0]?.shopify_customer_id
  if (client) await desabonnerClient(client, le)
}
