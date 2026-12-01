// Ce qu'Écho comprend d'un e-mail reçu : de qui il vient, ce que c'est (une réponse, une absence, un désabonnement),
// son texte lisible, et le message qu'on renvoie à qui répond la première fois. Des fonctions pures : le webhook
// les appelle, les tests les éprouvent seules.

export type Genre = 'reponse' | 'absence' | 'desabonnement'

/** « Camille Durand <camille@x.fr> » ou « camille@x.fr » : l'adresse, en minuscules. */
export function adresseDe(de: string): string {
  const entre = /<([^<>]+)>/.exec(de)
  return (entre?.[1] ?? de).trim().toLowerCase()
}

/** « Camille Durand <camille@x.fr> » : le nom affiché, s'il y en a un. */
export function nomDe(de: string): string | null {
  if (!de.includes('<')) return null
  const nom = de.replace(/<[^<>]*>/, '').replace(/["']/g, '').trim()
  return nom === '' ? null : nom
}

// Une adresse que les filtres de la base ne confondent pas avec une autre : sans joker, sans virgule, sans parenthèse.
export const adresseSure = (adresse: string) => /^[^\s*,()<>]+@[^\s*,()<>]+\.[^\s*,()<>]+$/.test(adresse)

const ABSENCE_OBJET = /^\s*(r[ée]ponse automatique|automatic reply|auto(matic)?[ -]?reply|out of office|absence|absent|auto:)/i
const EXPEDITEUR_MACHINE = /^(mailer-daemon|postmaster|no-?reply|do-?not-?reply|ne-?pas-?repondre|noreply)@/i

/** Une réponse automatique d'absence, d'un robot ou d'un serveur : rien à lire, rien à répondre. */
export function estUneMachine(de: string, objet: string, entetes: Record<string, string>): boolean {
  const auto = entetes['auto-submitted']?.trim().toLowerCase()
  const precedence = entetes['precedence']?.trim().toLowerCase()
  return (
    (auto !== undefined && auto !== '' && auto !== 'no') ||
    ['bulk', 'auto_reply', 'junk', 'list'].includes(precedence ?? '') ||
    'x-autoreply' in entetes ||
    'x-autorespond' in entetes ||
    ABSENCE_OBJET.test(objet) ||
    EXPEDITEUR_MACHINE.test(adresseDe(de))
  )
}

/** Le mailto de l'en-tête List-Unsubscribe envoie un message dont l'objet est « desabonnement ». */
export function estUnDesabonnement(objet: string): boolean {
  return objet.replace(/^\s*((re|tr|fw|fwd)\s*:\s*)+/i, '').trim().toLowerCase() === 'desabonnement'
}

export function genreDe(de: string, objet: string, entetes: Record<string, string>): Genre {
  if (estUnDesabonnement(objet)) return 'desabonnement'
  return estUneMachine(de, objet, entetes) ? 'absence' : 'reponse'
}

const TEXTE_MAX = 20_000

/** Le texte d'une réponse : celui de l'e-mail, ou son HTML rendu en texte ; sans la citation du message d'origine. */
export function texteLisible(texte: string | null, html: string | null): string {
  const brut =
    texte?.trim() ??
    (html ?? '')
      .replace(/<(style|script)[\s\S]*?<\/\1>/gi, '')
      .replace(/<br\s*\/?>|<\/(p|div|li|tr|h\d)>/gi, '\n')
      .replace(/<[^>]+>/g, '')
      .replace(/&nbsp;/g, ' ')
      .replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&#39;|&apos;/g, '’')
      .replace(/&quot;/g, '"')
  const lignes = brut.replace(/\r\n?/g, '\n').split('\n')
  const citation = lignes.findIndex((l) => /^(le .{5,200} a écrit\s*:?|on .{5,200} wrote\s*:?|-{2,}\s*(message d'origine|original message))/i.test(l.trim()) || l.startsWith('>'))
  const garde = citation === -1 ? lignes : lignes.slice(0, citation)
  return garde.join('\n').replace(/\n{3,}/g, '\n\n').trim().slice(0, TEXTE_MAX)
}

/** « {prénom} » et « {questionnaire} » du message automatique. Sans prénom : « Explorateur », comme dans les lettres. */
export function remplirMessage(texte: string, prenom: string | null, questionnaire: string): string {
  return texte.replaceAll('{prénom}', prenom?.trim() || 'Explorateur').replaceAll('{questionnaire}', questionnaire)
}
