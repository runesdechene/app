/**
 * QUOI     — la forme de la page « Le camp » lue depuis `vie_du_camp()` (migrations 649, 656, 667) : qui
 *            est passé en deux jours et son mot, trois chiffres de la semaine, les nouvelles (lieux ajoutés,
 *            découvertes, nouveaux Porteurs, paliers) et l'activité (les petits faits de deux jours).
 * POURQUOI — rien n'est supposé : chaque champ est prouvé.
 */
import { booleen, chaine, liste, nombre, objet, ouNull } from '@/shared/lib/lire'
import type { Point } from '@/shared/lib/distance'
import { lireEmotions, lireReacteur, type Emotions, type Reacteur } from '@/shared/lib/emotions'

export type Present = {
  id: string
  nom: string
  avatar: string | null
  enLigne: boolean
  vuA: string | null // le dernier passage (mig 654)
  titre: string | null // le premier titre de son profil (mig 665)
  niveau: number // mig 666
  mot: Mot | null // son mot au camp, moins de 24 h (mig 667)
}

// Un très court texte ou un vocal ; qui y a réagi, et comment.
export type Mot = {
  texte: string | null
  voix: string | null
  reactions: Reacteur[]
  emotions: Emotions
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
  type: { nom: string; icone: string | null; couleur: string | null } | null // le type du lieu ajouté (mig 662, 663)
  reactions: Reacteur[] // qui a réagi (mig 662)
  position: Point | null // où est le lieu ajouté (mig 664)
  emotions: Emotions
}

const SORTES = [
  'visite',
  'enigmes_reussies',
  'enigmes_manquees',
  'decouvertes',
  'ajout',
  'quete',
  'recit',
] as const

export type Activite = {
  fait: string
  sorte: (typeof SORTES)[number]
  quand: string // pour une visite sur place, arrondi à l'heure par la base (mig 656)
  qui: { id: string; nom: string }
  sujet: string | null // le lieu visité ou ajouté
  nombre: number | null // les énigmes ou les découvertes du jour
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
      activite: Activite[] // les vingt derniers faits, le plus récent d'abord
    }

const lirePresent = (v: unknown): Present => {
  const p = objet(v)
  return {
    id: chaine(p.id),
    nom: chaine(p.nom),
    avatar: ouNull(chaine)(p.avatar),
    enLigne: booleen(p.en_ligne),
    vuA: ouNull(chaine)(p.vu_a),
    titre: ouNull(chaine)(p.titre),
    niveau: nombre(p.niveau),
    mot: ouNull(lireMot)(p.mot),
  }
}

const lireMot = (v: unknown): Mot => {
  const m = objet(v)
  return {
    texte: ouNull(chaine)(m.texte),
    voix: ouNull(chaine)(m.voix),
    reactions: liste(lireReacteur)(m.reactions),
    emotions: lireEmotions(m.emotions, m.mienne),
  }
}

const lireType = (v: unknown) => {
  const t = objet(v)
  return { nom: chaine(t.nom), icone: ouNull(chaine)(t.icone), couleur: ouNull(chaine)(t.couleur) }
}

const lirePoint = (v: unknown): Point => {
  const p = objet(v)
  return { latitude: nombre(p.lat), longitude: nombre(p.lng) }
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
    type: ouNull(lireType)(n.type),
    reactions: liste(lireReacteur)(n.reactions),
    position: ouNull(lirePoint)(n.position),
    emotions: lireEmotions(n.emotions, n.mienne),
  }
}

const lireActivite = (v: unknown): Activite => {
  const a = objet(v)
  const qui = objet(a.qui)
  const sorte = SORTES.find((s) => s === a.sorte)
  if (!sorte) throw new Error('activité inconnue')
  return {
    fait: chaine(a.fait),
    sorte,
    quand: chaine(a.quand),
    qui: { id: chaine(qui.id), nom: chaine(qui.nom) },
    sujet: ouNull(chaine)(a.sujet),
    nombre: ouNull(nombre)(a.nombre),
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
    activite: liste(lireActivite)(c.activite),
  }
}
