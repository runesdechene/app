// Un e-mail reçu par Resend (webhook « email.received ») : Écho le lit, le range, et agit seulement quand c'est sûr.
//   - une réponse à une lettre : rangée dans « Réponses » ; si c'est la première de cette personne et que le message
//     automatique est ALLUMÉ (il naît éteint), elle reçoit une seule fois le sondage ;
//   - une absence ou un robot : rangée à part, jamais de réponse automatique (pas de boucle) ;
//   - le mailto de désabonnement : l'accord est retiré, jusque chez Shopify.
// Le webhook ne porte que des métadonnées : le texte et les en-têtes se lisent par l'API de réception de Resend.
// Un doublon (Resend renvoie un événement) ne refait rien : l'insertion est refusée, donc rien n'est renvoyé.

import { colonnesAccord } from './accord'
import { EXPEDITEUR, HUB, REPONSES } from './adresses'
import { adresseDe, adresseSure, genreDe, nomDe, remplirMessage, texteLisible } from './echo'
import { signer } from './jeton'
import { envoyerTexte } from './resend'
import { supabase } from './rest'
import { desabonnerChezShopify } from './shopify'

export type Recu = {
  type: string
  created_at: string
  data?: { email_id?: string; from?: string; to?: string[]; received_for?: string[]; subject?: string }
}

type Fiche = { id: string; first_name: string | null; email_address: string; accord_nouvelles: boolean }
type Contenu = { text: string | null; html: string | null; headers: Record<string, unknown> | null }

// Écho ne lit que ce qui arrive à son adresse : les autres e-mails du compte Resend ne le regardent pas.
const DOMAINE = '@missives.runesdechene.com'

function json(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json' } })
}

const entetesEnMinuscules = (entetes: Record<string, unknown> | null): Record<string, string> =>
  Object.fromEntries(Object.entries(entetes ?? {}).map(([cle, valeur]) => [cle.toLowerCase(), String(valeur)]))

async function lireLignes<T>(chemin: string): Promise<T[]> {
  const r = await supabase(chemin)
  if (!r.ok) throw new Error(`lecture ${chemin}`)
  return (await r.json()) as T[]
}

/** La fiche de cette adresse, sans tenir compte des majuscules ; `_` et `%` d'une adresse ne sont pas des jokers. */
async function trouverFiche(adresse: string): Promise<Fiche | null> {
  if (!adresseSure(adresse)) return null
  const motif = encodeURIComponent(adresse.replace(/[\\%_]/g, '\\$&'))
  const [fiche] = await lireLignes<Fiche>(`users?select=id,first_name,email_address,accord_nouvelles&email_address=ilike.${motif}&limit=1`)
  return fiche ?? null
}

/**
 * La lettre la plus récente envoyée à cette personne avant sa réponse, si l'objet de la réponse la cite : un essai ou un
 * message écrit à part n'est pas rattaché à une lettre qu'il ne cite pas (essai du 13/12/2026).
 */
async function derniereLettre(userId: string, avant: string, objet: string): Promise<number | null> {
  const [envoi] = await lireLignes<{ missive_id: number; missives: { objet: string | null } | null }>(
    `missive_envois?select=missive_id,missives(objet)&user_id=eq.${encodeURIComponent(userId)}&envoye_le=lte.${encodeURIComponent(avant)}&order=envoye_le.desc&limit=1`,
  )
  const lettre = envoi?.missives?.objet
  return envoi && lettre && objet.toLowerCase().includes(lettre.toLowerCase()) ? envoi.missive_id : null
}

async function aDejaRepondu(userId: string): Promise<boolean> {
  return (await lireLignes<{ id: string }>(`echo_reponses?select=id&user_id=eq.${encodeURIComponent(userId)}&genre=eq.reponse&limit=1`)).length > 0
}

/** Le message de « première réponse », si Uriel l'a allumé. Ne lève jamais : la réponse est déjà rangée. */
async function repondrePremiere(fiche: Fiche, adresse: string): Promise<void> {
  try {
    const cle = process.env.RESEND_API_KEY
    if (!cle || !fiche.accord_nouvelles || adresse.endsWith(DOMAINE)) return
    const [message] = await lireLignes<{ actif: boolean; objet: string; texte: string }>('echo_messages?cle=eq.premiere_reponse&select=actif,objet,texte')
    if (!message?.actif) return
    const jeton = signer(fiche.id)
    const sondage = `${HUB}/qui-es-tu?j=${encodeURIComponent(signer(fiche.id, 'questionnaire'))}`
    const texte = `${remplirMessage(message.texte, fiche.first_name, sondage)}\n\n—\nSe désabonner : ${HUB}/desabonnement?j=${jeton}`
    const resultat = await envoyerTexte(
      {
        from: EXPEDITEUR,
        to: [fiche.email_address],
        reply_to: REPONSES,
        subject: message.objet,
        text: texte,
        headers: {
          'List-Unsubscribe': `<${HUB}/.netlify/functions/missives-desabonnement?j=${jeton}>, <mailto:${REPONSES}?subject=desabonnement>`,
          'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click',
        },
      },
      cle,
      `echo-premiere-${fiche.id}`,
    )
    if ('erreur' in resultat) console.error('echo : la première réponse n’est pas partie :', resultat.erreur)
  } catch (erreur) {
    console.error('echo : la première réponse a échoué :', erreur)
  }
}

export async function recevoir(evenement: Recu): Promise<Response> {
  const d = evenement.data
  const destinataires = [...(d?.to ?? []), ...(d?.received_for ?? [])]
  if (!d?.email_id || !d.from || !destinataires.some((a) => a.toLowerCase().includes(DOMAINE))) return json({ ok: true, ignore: 'pas pour Écho' })

  // Lire un e-mail reçu exige une clé à accès complet ; la clé d'envoi, elle, peut rester limitée à l'envoi.
  const cleApi = process.env.RESEND_RECEPTION_KEY ?? process.env.RESEND_API_KEY
  if (!cleApi) return json({ error: 'RESEND_RECEPTION_KEY not configured' }, 500)
  const lu = await fetch(`https://api.resend.com/emails/receiving/${encodeURIComponent(d.email_id)}`, { headers: { Authorization: `Bearer ${cleApi}` } })
  if (!lu.ok) return json({ error: `Resend n’a pas rendu l’e-mail (HTTP ${String(lu.status)})` }, 502)
  const contenu = (await lu.json()) as Contenu

  const objet = d.subject ?? ''
  const adresse = adresseDe(d.from)
  const genre = genreDe(d.from, objet, entetesEnMinuscules(contenu.headers))
  const fiche = await trouverFiche(adresse)
  const premiere = genre === 'reponse' && fiche !== null && !(await aDejaRepondu(fiche.id))

  const inseree = await supabase('echo_reponses?on_conflict=resend_id', {
    method: 'POST',
    headers: { Prefer: 'resolution=ignore-duplicates,return=representation' },
    body: JSON.stringify({
      resend_id: d.email_id,
      user_id: fiche?.id ?? null,
      missive_id: fiche ? await derniereLettre(fiche.id, evenement.created_at, objet) : null,
      de: adresse,
      nom: nomDe(d.from),
      objet,
      texte: texteLisible(contenu.text, contenu.html),
      genre,
      recu_le: evenement.created_at,
      premiere,
    }),
  })
  if (!inseree.ok) return json({ error: 'Écho n’a pas pu ranger la réponse' }, 500)
  if (((await inseree.json()) as unknown[]).length === 0) return json({ ok: true, doublon: true })

  if (fiche && genre === 'desabonnement') {
    await supabase(`users?id=eq.${encodeURIComponent(fiche.id)}`, {
      method: 'PATCH',
      body: JSON.stringify(colonnesAccord({ accord: false, le: evenement.created_at, porte: 'desabonnement' })),
    })
    await desabonnerChezShopify(fiche.id, evenement.created_at)
  }
  if (fiche && premiere) await repondrePremiere(fiche, adresse)
  return json({ ok: true })
}
