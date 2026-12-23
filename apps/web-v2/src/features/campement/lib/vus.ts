/**
 * QUOI     — ce qui a déjà été vu sur cet appareil : les récits ouverts (l'anneau de braise ne brille
 *            que tant qu'un récit n'a pas été vu, Uriel, 17/12) les quêtes du tableau et les vœux du sapin
 *            (leur pastille compte ce qu'on n'a pas encore vu, Uriel, 21/12).
 * ATTENTION — gardé sur l'appareil, pas en base : sur un autre téléphone, l'anneau et la pastille
 *            reviennent une fois. S'ils ne peuvent pas l'être (navigation privée), ils restent, sans plus.
 */
const RECITS = 'recits-vus-2' // changée le 17/12 : tout redevient « pas vu », pour l'essai d'Uriel
const OBJETS = { quetes: 'quetes-vues', voeux: 'voeux-vus', annonces: 'annonces-vues' }
const GARDES = 200 // un récit dure sept jours, une quête quelques semaines : les plus anciens ne servent plus

function lire(cle: string): string[] {
  try {
    const vus: unknown = JSON.parse(localStorage.getItem(cle) ?? '[]')
    return Array.isArray(vus) ? vus.filter((v): v is string => typeof v === 'string') : []
  } catch {
    return []
  }
}

function marquer(cle: string, ids: string[]) {
  const vus = lire(cle)
  const neufs = ids.filter((id) => !vus.includes(id))
  if (neufs.length === 0) return
  try {
    localStorage.setItem(cle, JSON.stringify([...vus, ...neufs].slice(-GARDES)))
  } catch {
    // Rien à faire : l'anneau ou la pastille restera.
  }
}

export function recitVu(id: string) {
  return lire(RECITS).includes(id)
}

export function marquerRecitVu(id: string) {
  marquer(RECITS, [id])
}

// Ce qu'un objet du décor a de neuf pour moi : les quêtes du tableau, les vœux du sapin, les
// annonces de la tente.
export function pasVus(objet: keyof typeof OBJETS, ids: string[]) {
  const vus = lire(OBJETS[objet])
  return ids.filter((id) => !vus.includes(id)).length
}

export function marquerVus(objet: keyof typeof OBJETS, ids: string[]) {
  marquer(OBJETS[objet], ids)
}
