/**
 * QUOI     — le fil du camp (maquette du 20/12) : les nouvelles et les sondages de la semaine
 *            mêlés, le plus récent d'abord ; celui qui fait la une ; le reste rangé par jour.
 * POURQUOI — un sondage officiel tient la une tant que je n'ai pas voté ; sinon, c'est le dernier
 *            lieu ajouté avec une photo.
 */
import type { Nouvelle } from '../api/lireCamp'
import type { Recit, Sondage } from '../api/lireCampement'

export type Ligne =
  | { cle: string; quand: string; genre: 'nouvelle'; nouvelle: Nouvelle }
  | { cle: string; quand: string; genre: 'sondage'; recit: Recit; sondage: Sondage }

export function lignesDuFil(nouvelles: Nouvelle[], recits: Recit[]): Ligne[] {
  const lignes: Ligne[] = nouvelles.map((n) => ({
    cle: n.fait,
    quand: n.quand,
    genre: 'nouvelle',
    nouvelle: n,
  }))
  for (const r of recits) {
    if (r.sondage)
      lignes.push({ cle: r.id, quand: r.quand, genre: 'sondage', recit: r, sondage: r.sondage })
  }
  return lignes.sort((a, b) => Date.parse(b.quand) - Date.parse(a.quand))
}

const sondageAVoter = (l: Ligne) =>
  l.genre === 'sondage' && l.sondage.officiel && l.sondage.monVote === null
const lieuEnPhoto = (l: Ligne) =>
  l.genre === 'nouvelle' && l.nouvelle.genre === 'ajout' && l.nouvelle.images.length > 0

export const laUne = (lignes: Ligne[]) => lignes.find(sondageAVoter) ?? lignes.find(lieuEnPhoto)

const JOUR = 24 * 60 * 60 * 1000
const minuit = (d: number) => new Date(d).setHours(0, 0, 0, 0)

function nomDuJour(quand: string, maintenant: number) {
  // Arrondi : le jour d'un changement d'heure dure 23 ou 25 heures.
  const ecart = Math.round((minuit(maintenant) - minuit(Date.parse(quand))) / JOUR)
  if (ecart <= 0) return 'Aujourd’hui'
  if (ecart === 1) return 'Hier'
  return new Date(quand).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric' })
}

export function parJour(lignes: Ligne[], maintenant = Date.now()) {
  const jours: { jour: string; lignes: Ligne[] }[] = []
  for (const l of lignes) {
    const jour = nomDuJour(l.quand, maintenant)
    const dernier = jours.at(-1)
    if (dernier?.jour === jour) dernier.lignes.push(l)
    else jours.push({ jour, lignes: [l] })
  }
  return jours
}
