// La signature de Runes de Chêne sous une réponse : en texte (pour les messageries qui n'affichent que ça) et en HTML.
// Des fonctions pures : la fonction Netlify les appelle, les tests les éprouvent seules.

export type Signature = { actif: boolean; nom: string; role: string; logo: string; site: string; instagram: string }

const echapper = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

/** Le site tel qu'on l'écrit (« runesdechene.com ») devient une adresse https ; une adresse complète reste telle quelle. */
const adresseDuSite = (site: string) => (/^https?:\/\//i.test(site) ? site : `https://${site}`)
const identifiantInsta = (insta: string) => insta.replace(/^@/, '').replace(/^https?:\/\/(www\.)?instagram\.com\//i, '').replace(/\/$/, '')

/** Chaque ligne de la signature, vide ou non : le texte et le HTML en tirent la même chose. */
function lignes(s: Signature) {
  return {
    nom: s.nom.trim(),
    role: s.role.trim(),
    site: s.site.trim(),
    instagram: identifiantInsta(s.instagram.trim()),
    logo: /^https:\/\//.test(s.logo.trim()) ? s.logo.trim() : '',
  }
}

export function signatureEnTexte(s: Signature): string {
  const l = lignes(s)
  return [l.nom, l.role, [l.site, l.instagram && `@${l.instagram}`].filter(Boolean).join(' · ')].filter(Boolean).join('\n')
}

export function signatureEnHtml(s: Signature): string {
  const l = lignes(s)
  const lien = (href: string, texte: string) => `<a href="${echapper(href)}" style="color:#15181a;text-decoration:underline">${echapper(texte)}</a>`
  const liens = [l.site && lien(adresseDuSite(l.site), l.site), l.instagram && lien(`https://instagram.com/${l.instagram}`, `@${l.instagram}`)].filter(Boolean).join(' &nbsp;·&nbsp; ')
  // Le logo est carré et de la hauteur du texte à sa droite : le nom (21 px), le rôle (21 px) et les liens (20 px), quand ils existent.
  const hauteur = 21 + (l.role ? 21 : 0) + (liens ? 20 : 0)
  const logo = l.logo ? `<td style="padding-right:14px;vertical-align:middle"><img src="${echapper(l.logo)}" alt="" width="${String(hauteur)}" height="${String(hauteur)}" style="display:block;width:${String(hauteur)}px;height:${String(hauteur)}px;border-radius:8px"></td>` : ''
  return `<table role="presentation" cellpadding="0" cellspacing="0" style="margin-top:20px;border-top:1px solid #e6e9e4;padding-top:16px"><tr>${logo}<td style="vertical-align:middle;font:14px/1.5 -apple-system,'Segoe UI',Helvetica,Arial,sans-serif;color:#15181a"><b>${echapper(l.nom)}</b>${l.role ? `<br><span style="color:#5d6560">${echapper(l.role)}</span>` : ''}${liens ? `<br><span style="font-size:13px">${liens}</span>` : ''}</td></tr></table>`
}
