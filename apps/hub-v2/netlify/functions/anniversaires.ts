// Chaque matin (6 h UTC), les anniversaires du jour : un code Shopify unique par personne (15 % sur la commande,
// un seul usage, 15 jours), noté dans le Hub, puis la personne entre dans la suite « Anniversaire » d'Écho, qui
// pose le code dans l'e-mail (« {Code Anniversaire} », echo_valeurs). Seuls ceux que la suite prendrait reçoivent un code
// (anniversaires_a_coder, mig 610) : suite allumée, accord aux nouvelles, pas encore de code cette année.

import crypto from 'crypto'
import { supabase } from './lib/rest'

const BOUTIQUE = 'runes-de-chene.myshopify.com'
// Sans 0/O ni 1/I/L : un code se recopie sans se tromper.
const ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'
const JOURS = 15 // court, pour donner envie de s'en servir vite (Uriel, 14/12/2026)
const CREER = `mutation($d: DiscountCodeBasicInput!) {
  discountCodeBasicCreate(basicCodeDiscount: $d) { codeDiscountNode { id } userErrors { message } }
}`

export function nouveauCode(): string {
  return 'ANNIV-' + Array.from(crypto.randomBytes(6), (o) => ALPHABET[o % ALPHABET.length]).join('')
}

/** Le code chez Shopify ; son identifiant, ou null si Shopify refuse. */
async function creerChezShopify(code: string, jeton: string): Promise<string | null> {
  const maintenant = new Date()
  const r = await fetch(`https://${BOUTIQUE}/admin/api/2026-01/graphql.json`, {
    method: 'POST',
    headers: { 'X-Shopify-Access-Token': jeton, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      query: CREER,
      variables: {
        d: {
          title: `Anniversaire ${code}`,
          code,
          startsAt: maintenant.toISOString(),
          endsAt: new Date(maintenant.getTime() + JOURS * 86_400_000).toISOString(),
          context: { all: 'ALL' },
          customerGets: { value: { percentage: 0.15 }, items: { all: true } },
          usageLimit: 1,
          appliesOncePerCustomer: true,
        },
      },
    }),
  })
  if (!r.ok) {
    console.error('anniversaires : Shopify HTTP', r.status)
    return null
  }
  const { data } = (await r.json()) as { data?: { discountCodeBasicCreate?: { codeDiscountNode: { id: string } | null; userErrors: { message: string }[] } } }
  const cree = data?.discountCodeBasicCreate
  if (!cree?.codeDiscountNode) console.error('anniversaires : Shopify refuse', cree?.userErrors.map((e) => e.message).join(' ; '))
  return cree?.codeDiscountNode?.id ?? null
}

export default async function handler() {
  const jeton = process.env.SHOPIFY_ACCESS_TOKEN
  if (!jeton) {
    console.error('anniversaires : SHOPIFY_ACCESS_TOKEN manquant')
    return new Response(null, { status: 500 })
  }
  const r = await supabase('rpc/anniversaires_a_coder', { method: 'POST', body: '{}' })
  if (!r.ok) {
    console.error('anniversaires : base HTTP', r.status)
    return new Response(null, { status: 500 })
  }
  const personnes = (await r.json()) as string[]
  let codes = 0
  for (const personne of personnes) {
    const code = nouveauCode()
    const shopify = await creerChezShopify(code, jeton)
    if (!shopify) continue // sans code, pas d'e-mail : la personne n'entre pas dans la suite
    const note = await supabase('rpc/anniversaire_noter', {
      method: 'POST',
      body: JSON.stringify({ p_user: personne, p_code: code, p_shopify: shopify }),
    })
    if (note.ok) codes += 1
    else console.error('anniversaires : noter HTTP', note.status, '(code', shopify, 'créé chez Shopify)')
  }
  console.log(`anniversaires : ${String(codes)} code(s) sur ${String(personnes.length)}`)
  return new Response(null, { status: 204 })
}

export const config = { schedule: '0 6 * * *' }
