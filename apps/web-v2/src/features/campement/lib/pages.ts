/**
 * QUOI     — un récit texte découpé en pages (piste A, Uriel 15/12) : des phrases entières, regroupées
 *            tant qu'elles tiennent sur une page ; une phrase trop longue se coupe entre deux mots.
 * POURQUOI — un récit fait jusqu'à 2 000 signes et l'écran n'en tient que quelques centaines en
 *            grand : on tourne les pages comme dans un livre. Les phrases viennent du navigateur
 *            (Intl.Segmenter), qui connaît les abréviations et les guillemets.
 */
export const PAGE = 200 // signes par page, en grand sur un téléphone

// Le temps de lire un texte à voix basse (~16 signes par seconde), jamais moins de 5 secondes.
export const lecture = (texte: string) => Math.max(5000, texte.length * 60)

const phrases = new Intl.Segmenter('fr', { granularity: 'sentence' })

export function enPages(texte: string, taille = PAGE): string[] {
  const pages: string[] = []
  let page = ''
  const poser = (morceau: string) => {
    if (page && page.length + morceau.length > taille) {
      pages.push(page.trim())
      page = ''
    }
    page += morceau
  }
  for (const { segment } of phrases.segment(texte.trim())) {
    if (segment.length <= taille) poser(segment)
    else for (const mot of segment.split(/(?<=\s)/)) poser(mot)
  }
  if (page.trim()) pages.push(page.trim())
  return pages
}
