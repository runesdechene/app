// Répondre à une réponse depuis Écho : le message qui part, avec ce qui le range dans le même fil de discussion
// chez la personne (« Re: » devant l'objet, les en-têtes In-Reply-To et References) et le message d'origine cité en bas.
// Des fonctions pures : la fonction Netlify les appelle, les tests les éprouvent seules.

import { EXPEDITEUR, REPONSES } from './adresses'
import { signatureEnHtml, signatureEnTexte, type Signature } from './echo-signature'
import { texteEnHtml, type MessageTexte } from './resend'

export type ReponseRecue = { de: string; nom: string | null; objet: string; texte: string; recu_le: string }

const jour = new Intl.DateTimeFormat('fr-FR', { dateStyle: 'long', timeStyle: 'short', timeZone: 'Europe/Paris' })

/** « Re: » devant l'objet, sans le doubler. */
export const objetDeReponse = (objet: string) => (/^\s*re\s*:/i.test(objet) ? objet.trim() : `Re: ${objet.trim()}`)

/** Le message d'origine, cité comme le font les messageries : « Le … , X a écrit : » puis chaque ligne précédée de « > ». */
function citation(r: ReponseRecue): string {
  const quoi = r.texte.trim().split('\n').map((ligne) => `> ${ligne}`.trimEnd()).join('\n')
  return `Le ${jour.format(new Date(r.recu_le))}, ${r.nom ?? r.de} a écrit :\n${quoi}`
}

/** `idDuMessage` : l'identifiant (Message-ID) du message auquel on répond ; sans lui, le message part hors du fil. */
export function composerReponse(r: ReponseRecue, texte: string, idDuMessage: string | null, signature: Signature | null = null): MessageTexte {
  const lien = idDuMessage && /^<[^<>\s]+>$/.test(idDuMessage) ? idDuMessage : null
  return {
    from: EXPEDITEUR,
    to: [r.de],
    reply_to: REPONSES,
    subject: objetDeReponse(r.objet),
    text: [texte.trim(), signature?.actif ? signatureEnTexte(signature) : '', citation(r)].filter(Boolean).join('\n\n'),
    // Le HTML se compose par morceaux : la réponse, la signature, puis la citation. La signature ne repasse pas par le texte.
    html: [
      texteEnHtml(texte.trim()),
      signature?.actif ? `<div style="padding-bottom:16px">${signatureEnHtml(signature)}</div>` : '',
      texteEnHtml(citation(r)),
    ].join(''),
    headers: lien ? { 'In-Reply-To': lien, 'References': lien } : {},
  }
}
