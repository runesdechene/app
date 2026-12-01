// Source : `pnpm build` l'empaquette en un seul fichier dans netlify/functions (build:fonctions, voir le README).
// « Envoyer un essai » dans l'écran Écrire du Hub (admin seulement) : la Missive enregistrée part tout de suite
// à UNE adresse choisie (la sienne par défaut), telle que la vraie : sans « [Essai] » dans l'objet, pour voir
// où une boîte la range (Uriel, 26/11/2026). Rien n'est noté dans missive_envois.

import { exigerAdmin } from '../functions/lib/admin'
import { message, type Missive } from '../functions/lib/missive'
import { envoyerLot } from '../functions/lib/resend'

const SUPABASE_URL = process.env.VITE_SUPABASE_URL!
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY!

function json(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' },
  })
}

// Les mêmes faux prénoms que missives_prendre_lot : la lettre dit alors « Explorateur ».
const FAUX_PRENOMS = ['Un Voyageur', 'Client Shopify', 'Pionnier']

/**
 * La personne qui reçoit l'essai. Son lien de désabonnement doit être le SIEN : signé à l'admin, il désabonnerait
 * l'admin au clic d'un testeur. Une adresse inconnue du Hub reçoit un lien qui ne désabonne personne.
 */
async function destinataire(adresse: string) {
  const [fiche] = await lire<{ id: string; first_name: string | null }>(
    `users?select=id,first_name&email_address=eq.${encodeURIComponent(adresse)}&limit=1`,
  )
  const prenom = fiche?.first_name?.trim()
  return {
    user_id: fiche?.id ?? 'essai',
    email: adresse,
    prenom: prenom && !FAUX_PRENOMS.includes(prenom) ? prenom : null,
  }
}

async function lire<T>(chemin: string): Promise<T[]> {
  const r = await fetch(`${SUPABASE_URL}/rest/v1/${chemin}`, {
    headers: { 'apikey': SUPABASE_KEY, 'Authorization': `Bearer ${SUPABASE_KEY}` },
  })
  return (await r.json()) as T[]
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

  const corps = (await request.json().catch(() => ({}))) as { id?: unknown; adresse?: unknown }
  if (typeof corps.id !== 'number') return json({ error: 'Quelle Missive ?' }, 400)
  const adresse = typeof corps.adresse === 'string' ? corps.adresse.trim().toLowerCase() : ''
  // Une seule adresse : ni virgule, ni point-virgule, ni chevrons.
  if (adresse && !/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(adresse)) {
    return json({ error: 'Cette adresse n’est pas valable.' }, 400)
  }
  const cle = process.env.RESEND_API_KEY
  if (!cle) return json({ error: 'RESEND_API_KEY manquante dans Netlify' }, 500)

  try {
    const [moi] = await lire<{ email_address: string; first_name: string | null }>(
      `users?select=email_address,first_name&id=eq.${encodeURIComponent(auth.userId)}`,
    )
    const [lue] = await lire<Missive & { contenu_envoi: Missive['contenu'] | null }>(
      `missives?id=eq.${String(corps.id)}&select=id,modele,contenu,contenu_envoi,couleurs,apercu,objet`,
    )
    // La lettre telle qu'elle part (photos penchées par le Hub), sinon le brouillon.
    const missive = lue && ({ ...lue, contenu: lue.contenu_envoi ?? lue.contenu } as Missive)
    if (!moi || !missive) return json({ error: 'Missive ou compte introuvable' }, 404)

    const aMoi = !adresse || adresse === moi.email_address.toLowerCase()
    const essai = await message(
      missive,
      aMoi ? { user_id: auth.userId, email: moi.email_address, prenom: moi.first_name } : await destinataire(adresse),
    )
    // TEMPORAIRE (test Gmail du 01/12/2026) : l'essai part au nom de « Uriel » seul. À retirer après le test.
    const aEnvoyer = { ...essai, from: 'Uriel <uriel@missives.runesdechene.com>' }
    const [resultat] = await envoyerLot([{ message: aEnvoyer, cle: `essai-${String(missive.id)}-${String(Date.now())}` }], cle)
    // Le texte de Resend peut citer l'adresse : il ne quitte pas la fonction.
    if (!resultat || 'erreur' in resultat) return json({ error: 'Resend a refusé l’essai : le domaine est-il vérifié ?' }, 502)
    return json({ ok: true })
  } catch {
    return json({ error: 'Unexpected error' }, 500)
  }
}

export const config = {
  path: '/.netlify/functions/missives-essai',
}
