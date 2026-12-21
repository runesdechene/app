/**
 * QUOI     — la forme de la page « Le camp » lue depuis `vie_du_camp()` (migration 649) : qui est là,
 *            trois chiffres de la semaine, et les nouvelles (lieux ajoutés, découvertes, nouveaux
 *            Porteurs, paliers).
 * POURQUOI — rien n'est supposé : chaque champ est prouvé.
 */
import { booleen, chaine, liste, nombre, objet, ouNull } from '@/shared/lib/lire'
import { lireEmotions, type Emotions } from '@/shared/lib/emotions'

export type Present = {
  id: string
  nom: string
  avatar: string | null
  enLigne: boolean
  vuA: string | null // le dernier passage (mig 654)
}

const GENRES = ['ajout', 'decouvertes', 'fragment', 'lieux'] as const

export type Nouvelle = {
  fait: string
  genre: (typeof GENRES)[number]
  quand: string
  qui: { id: string; nom: string; avatar: string | null }
  sujet: string | null // le lieu ajouté, le Fragment, ou le lieu du palier
  nombre: number | null // les lieux découverts ce jour-là, le palier, ou le numéro du Porteur (mig 650)
  lieu: string | null // l'id du lieu ajouté
  region: string | null
  images: string[]
  emotions: Emotions
}

export type Camp =
  | { bientot: true }
  | {
      bientot: false
      presents: Present[] // les trente derniers passés, le plus récent d'abord
      enLigne: number
      passes: number
      chiffres: { lieux: number; decouvertes: number; porteurs: number }
      nouvelles: Nouvelle[]
    }

const lirePresent = (v: unknown): Present => {
  const p = objet(v)
  return {
    id: chaine(p.id),
    nom: chaine(p.nom),
    avatar: ouNull(chaine)(p.avatar),
    enLigne: booleen(p.en_ligne),
    // shortcut: tolère son absence tant que la 654 n'est pas appliquée ; obligatoire ensuite.
    vuA: p.vu_a === undefined ? null : ouNull(chaine)(p.vu_a),
  }
}

const lireNouvelle = (v: unknown): Nouvelle => {
  const n = objet(v)
  const qui = objet(n.qui)
  const genre = GENRES.find((g) => g === n.genre)
  if (!genre) throw new Error('nouvelle inconnue')
  return {
    fait: chaine(n.fait),
    genre,
    quand: chaine(n.quand),
    qui: { id: chaine(qui.id), nom: chaine(qui.nom), avatar: ouNull(chaine)(qui.avatar) },
    sujet: ouNull(chaine)(n.sujet),
    nombre: ouNull(nombre)(n.nombre),
    lieu: ouNull(chaine)(n.lieu),
    region: ouNull(chaine)(n.region),
    images: liste(chaine)(n.images),
    emotions: lireEmotions(n.emotions, n.mienne),
  }
}

export function lireCamp(v: unknown): Camp {
  const c = objet(v)
  if (c.bientot === true) return { bientot: true }
  const chiffres = objet(c.chiffres)
  return {
    bientot: false,
    presents: liste(lirePresent)(c.presents),
    enLigne: nombre(c.en_ligne),
    passes: nombre(c.passes),
    chiffres: {
      lieux: nombre(chiffres.lieux),
      decouvertes: nombre(chiffres.decouvertes),
      porteurs: nombre(chiffres.porteurs),
    },
    nouvelles: liste(lireNouvelle)(c.nouvelles),
  }
}
