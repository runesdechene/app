/**
 * QUOI     — les récits déjà ouverts sur cet appareil : l'anneau de braise d'un conteur ne brille
 *            que tant que son dernier récit n'a pas été vu (Uriel, 17/12).
 * ATTENTION — gardé sur l'appareil, pas en base : sur un autre téléphone, l'anneau revient une fois.
 *            S'il ne peut pas l'être (navigation privée), l'anneau reste, sans plus.
 */
const CLE = 'recits-vus-2' // changée le 17/12 : tout redevient « pas vu », pour l'essai d'Uriel
const GARDES = 200 // un récit dure sept jours : les plus anciens ne servent plus

function lire(): string[] {
  try {
    const vus: unknown = JSON.parse(localStorage.getItem(CLE) ?? '[]')
    return Array.isArray(vus) ? vus.filter((v): v is string => typeof v === 'string') : []
  } catch {
    return []
  }
}

export function recitVu(id: string) {
  return lire().includes(id)
}

export function marquerRecitVu(id: string) {
  const vus = lire()
  if (vus.includes(id)) return
  try {
    localStorage.setItem(CLE, JSON.stringify([...vus, id].slice(-GARDES)))
  } catch {
    // Rien à faire : l'anneau restera.
  }
}
