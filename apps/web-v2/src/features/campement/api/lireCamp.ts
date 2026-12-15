/**
 * QUOI     — la forme de la page « Le camp » lue depuis `le_camp()` (migration 616) : le coin du
 *            feu, mon mot, trois chiffres de la semaine, les hauts faits.
 * POURQUOI — rien n'est supposé : chaque champ est prouvé.
 */
import { booleen, chaine, liste, nombre, objet, ouNull } from '@/shared/lib/lire'

export type AuFeu = {
  id: string
  nom: string
  avatar: string | null
  vuA: string | null
  enLigne: boolean
  recit: string | null // son dernier récit de la semaine : il est conteur
  recitTitre: string | null
  mot: string | null
  motVoix: string | null
}

export type HautFait = {
  fait: string
  qui: { id: string; nom: string; avatar: string | null }
  genre: 'fragment' | 'lieux'
  sujet: string // le Fragment, ou le lieu du palier
  palier: number | null
  quand: string
  chopes: number
  leve: boolean
}

export type Camp =
  | { bientot: true }
  | {
      bientot: false
      coin: AuFeu[]
      auCoin: number
      monMot: { texte: string | null; voix: string | null } | null
      chiffres: { recits: number; chopes: number; nouveaux: number }
      hautsFaits: HautFait[]
    }

const lireAuFeu = (v: unknown): AuFeu => {
  const c = objet(v)
  return {
    id: chaine(c.id),
    nom: chaine(c.nom),
    avatar: ouNull(chaine)(c.avatar),
    vuA: ouNull(chaine)(c.vu_a),
    enLigne: booleen(c.en_ligne),
    recit: ouNull(chaine)(c.recit),
    recitTitre: ouNull(chaine)(c.recit_titre),
    mot: ouNull(chaine)(c.mot),
    motVoix: ouNull(chaine)(c.mot_voix),
  }
}

const lireHautFait = (v: unknown): HautFait => {
  const h = objet(v)
  return {
    fait: chaine(h.fait),
    qui: { id: chaine(h.qui), nom: chaine(h.nom), avatar: ouNull(chaine)(h.avatar) },
    genre: h.genre === 'fragment' ? 'fragment' : 'lieux',
    sujet: chaine(h.sujet),
    palier: ouNull(nombre)(h.palier),
    quand: chaine(h.quand),
    chopes: nombre(h.chopes),
    leve: booleen(h.leve),
  }
}

export function lireCamp(v: unknown): Camp {
  const c = objet(v)
  if (c.bientot === true) return { bientot: true }
  const mot = c.mon_mot == null ? null : objet(c.mon_mot)
  const chiffres = objet(c.chiffres)
  return {
    bientot: false,
    coin: liste(lireAuFeu)(c.coin),
    auCoin: nombre(c.au_coin),
    monMot: mot && { texte: ouNull(chaine)(mot.texte), voix: ouNull(chaine)(mot.voix) },
    chiffres: {
      recits: nombre(chiffres.recits),
      chopes: nombre(chiffres.chopes),
      nouveaux: nombre(chiffres.nouveaux),
    },
    hautsFaits: liste(lireHautFait)(c.hauts_faits),
  }
}
