// L'envoi par Resend, un lot de 100 au plus (le maximum de l'API). Chaque appel porte une clé
// d'idempotence : si un réveil renvoie ce que Resend a déjà pris, Resend l'ignore (24 h).
// Un lot refusé pour un message invalide (422) l'est en entier ; ses messages repartent alors un par un,
// pour noter chaque refus et laisser partir les autres. Toute autre panne (5xx, 429) ne renvoie rien :
// le lot est noté en échec, plutôt que de risquer un double envoi.

export type MessageResend = {
  from: string
  to: string[]
  reply_to: string
  subject: string
  html: string
  text: string
  headers: Record<string, string>
}

/** `cle` : la clé d'idempotence de ce message, stable d'un réveil à l'autre (« missive-personne »). */
export type AEnvoyer = { message: MessageResend; cle: string }
export type Resultat = { id: string } | { erreur: string }

export const TAILLE_DU_LOT_RESEND = 100

const API = 'https://api.resend.com'

export async function envoyerLot(lot: AEnvoyer[], cleApi: string): Promise<Resultat[]> {
  const cleDuLot = `lot-${lot[0]?.cle ?? ''}-${lot.at(-1)?.cle ?? ''}-${String(lot.length)}`
  const r = await appeler('/emails/batch', lot.map((m) => m.message), cleApi, cleDuLot)
  if (r.ok) {
    const { data } = (await r.json()) as { data: { id: string }[] }
    return data
  }
  if (r.status !== 422) return lot.map(() => ({ erreur: `Resend indisponible (HTTP ${String(r.status)})` }))
  const resultats: Resultat[] = []
  for (const m of lot) resultats.push(await envoyerSeul(m, cleApi))
  return resultats
}

/** Un message écrit à la main, en texte seul, à une seule personne (la réponse d'Écho à une première réponse). */
export type MessageTexte = Omit<MessageResend, 'html'>

export function envoyerTexte(message: MessageTexte, cleApi: string, cle: string, signatureHtml = ''): Promise<Resultat> {
  // Sans partie HTML, les messageries l'affichent en police à chasse fixe : le même texte part aussi en HTML, dans la police du courrier.
  return envoyerSeul({ message: { ...message, html: texteEnHtml(message.text, signatureHtml) }, cle }, cleApi)
}

const echapper = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

/** Le texte tel qu'écrit, en HTML (`signatureHtml` : la signature, déjà en HTML) : un retour à la ligne reste un retour à la ligne, les lignes « > » forment une citation. */
export function texteEnHtml(texte: string, signatureHtml = ''): string {
  const lignes = texte.split('\n')
  const blocs: string[] = []
  for (let i = 0; i < lignes.length; ) {
    const cite = lignes[i]?.startsWith('>') ?? false
    const groupe: string[] = []
    while (i < lignes.length && (lignes[i]?.startsWith('>') ?? false) === cite) groupe.push(lignes[i++] ?? '')
    const corps = echapper(groupe.map((l) => (cite ? l.replace(/^>\s?/, '') : l)).join('\n')).replace(/\n/g, '<br>')
    blocs.push(cite ? `<blockquote style="margin:32px 0 0;padding-left:12px;border-left:3px solid #dcdfd9;color:#5d6560">${corps}</blockquote>` : `<div>${corps}</div>`)
  }
  // La signature se glisse avant la citation du message d'origine ; sans citation, elle ferme le message.
  const iCitation = blocs.findIndex((b) => b.startsWith('<blockquote'))
  if (signatureHtml) blocs.splice(iCitation === -1 ? blocs.length : iCitation, 0, `<div style="padding-bottom:24px">${signatureHtml}</div>`)
  return `<div style="font:15px/1.6 -apple-system,'Segoe UI',Helvetica,Arial,sans-serif;color:#15181a">${blocs.join('')}</div>`
}

async function envoyerSeul(m: { message: unknown; cle: string }, cleApi: string): Promise<Resultat> {
  const r = await appeler('/emails', m.message, cleApi, m.cle)
  const corps = (await r.json().catch(() => ({}))) as { id?: string; message?: string }
  return r.ok && corps.id ? { id: corps.id } : { erreur: corps.message ?? `HTTP ${String(r.status)}` }
}

function appeler(chemin: string, corps: unknown, cleApi: string, idempotence: string) {
  return fetch(`${API}${chemin}`, {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${cleApi}`, 'Content-Type': 'application/json', 'Idempotency-Key': idempotence },
    body: JSON.stringify(corps),
  })
}
