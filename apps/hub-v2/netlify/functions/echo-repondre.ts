// « Répondre » dans Écho (admin) : envoie la réponse d'Uriel à une personne qui a répondu à une lettre, la range dans
// la conversation (echo_envois_reponses) et marque le message lu. Jamais à une absence ni à un désabonnement.
// Le message part du même expéditeur que les lettres, et se range dans le fil de la personne.

import crypto from 'node:crypto'
import { exigerAdmin } from './lib/admin'
import { adresseSure } from './lib/echo'
import { composerReponse, type ReponseRecue } from './lib/echo-repondre'
import { signatureEnHtml, type Signature } from './lib/echo-signature'
import { envoyerTexte } from './lib/resend'
import { supabase } from './lib/rest'

const TEXTE_MAX = 10_000
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

type Ligne = ReponseRecue & { id: string; genre: string; resend_id: string }

function json(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json' } })
}

/** L'identifiant du message reçu, pour que la réponse rejoigne son fil. Une panne ici n'empêche pas de répondre. */
async function idDuMessage(resendId: string): Promise<string | null> {
  const cle = process.env.RESEND_RECEPTION_KEY ?? process.env.RESEND_API_KEY
  if (!cle) return null
  try {
    const r = await fetch(`https://api.resend.com/emails/receiving/${encodeURIComponent(resendId)}`, { headers: { Authorization: `Bearer ${cle}` } })
    if (!r.ok) return null
    return ((await r.json()) as { message_id?: string }).message_id ?? null
  } catch {
    return null
  }
}

/** La signature allumée, ou rien : une panne ici n'empêche pas de répondre, la réponse part alors sans signature. */
async function laSignature(): Promise<Signature | null> {
  try {
    const r = await supabase('echo_signature?select=actif,nom,role,logo,site,instagram&limit=1')
    if (!r.ok) return null
    const [ligne] = (await r.json()) as Signature[]
    return ligne?.actif ? ligne : null
  } catch {
    return null
  }
}

export default async function handler(request: Request) {
  if (request.method !== 'POST') return json({ error: 'Method not allowed' }, 405)

  const auth = await exigerAdmin(request)
  if ('error' in auth) return json({ error: auth.error }, auth.status)

  const corps = (await request.json().catch(() => ({}))) as { reponse_id?: unknown; texte?: unknown }
  const texte = typeof corps.texte === 'string' ? corps.texte.trim() : ''
  if (typeof corps.reponse_id !== 'string' || !UUID.test(corps.reponse_id)) return json({ error: 'Réponse inconnue' }, 400)
  if (texte === '' || texte.length > TEXTE_MAX) return json({ error: 'Écris ta réponse (10 000 caractères au plus).' }, 400)

  const cleApi = process.env.RESEND_API_KEY
  if (!cleApi) return json({ error: 'RESEND_API_KEY not configured' }, 500)

  try {
    const lecture = await supabase(`echo_reponses?select=id,de,nom,objet,texte,genre,recu_le,resend_id&id=eq.${corps.reponse_id}&limit=1`)
    if (!lecture.ok) return json({ error: 'Écho n’a pas pu lire la réponse' }, 500)
    const [reponse] = (await lecture.json()) as Ligne[]
    if (!reponse) return json({ error: 'Réponse inconnue' }, 404)
    if (reponse.genre !== 'reponse' || !adresseSure(reponse.de)) return json({ error: 'On ne répond pas à cette personne depuis Écho.' }, 422)

    const signature = await laSignature()
    const message = composerReponse(reponse, texte, await idDuMessage(reponse.resend_id), signature)
    // La même réponse, envoyée deux fois d'un clic, ne part qu'une fois (Resend ignore la clé déjà vue, 24 h).
    const cle = `echo-repondre-${reponse.id}-${crypto.createHash('sha256').update(texte).digest('hex').slice(0, 16)}`
    const envoi = await envoyerTexte(message, cleApi, cle, signature?.actif ? signatureEnHtml(signature) : '')
    if ('erreur' in envoi) return json({ error: `Resend a refusé l’envoi : ${envoi.erreur}` }, 502)

    const rangee = await supabase('echo_envois_reponses?on_conflict=resend_id', {
      method: 'POST',
      headers: { Prefer: 'resolution=ignore-duplicates,return=minimal' },
      body: JSON.stringify({ reponse_id: reponse.id, texte, resend_id: envoi.id }),
    })
    await supabase(`echo_reponses?id=eq.${reponse.id}`, { method: 'PATCH', body: JSON.stringify({ lu: true }) })
    if (!rangee.ok) return json({ error: 'Ta réponse est partie, mais Écho ne l’a pas rangée dans la conversation.' }, 502)
    return json({ ok: true })
  } catch {
    return json({ error: 'Unexpected error' }, 500)
  }
}
