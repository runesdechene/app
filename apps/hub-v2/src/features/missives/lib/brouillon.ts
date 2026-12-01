/**
 * QUOI     — le brouillon d'une Missive et ses gestes : changer une zone, changer de modèle, ajouter,
 *            déplacer ou retirer une nouvelle. Des fonctions pures : l'écran garde le brouillon en état.
 * POURQUOI — une Missive neuve part du texte des maquettes : ses « {…} » disent quoi écrire où, et une zone
 *            vide ne se verrait pas pour être touchée.
 */
import { EXEMPLES, PALETTES, type Couleurs, type Lettre, type Modele, type Nouvelle } from '@runes/missives'
import type { Liste } from '../api/listes'

export type Brouillon = {
  id: number | null
  lettre: Lettre
  couleurs: Couleurs
  objet: string
  apercu: string
  liste: Liste | null
  /** L'étape de suite que cette Missive porte (mig 548), sinon null : elle part alors à une liste. */
  etape: number | null
  /** Elle attend son départ : tout enregistrement doit refaire la version qui part. */
  programmee: boolean
}

const NOUVELLES_MAX = 5

function contenuNeuf(modele: Modele): Lettre {
  // Une copie profonde : le brouillon ne doit jamais modifier les exemples.
  if (modele === 'missive') return { modele, contenu: structuredClone(EXEMPLES.missive) }
  if (modele === 'fragment') return { modele, contenu: structuredClone(EXEMPLES.fragment) }
  if (modele === 'carnet') return { modele, contenu: structuredClone(EXEMPLES.carnet) }
  return { modele, contenu: structuredClone(EXEMPLES.lettre) }
}

/** Une lettre neuve : le texte de son modèle, dans la palette choisie (celle de la marque par défaut). */
export function brouillonVide(modele: Modele, palette: keyof typeof PALETTES = 'marque'): Brouillon {
  return { id: null, lettre: contenuNeuf(modele), couleurs: PALETTES[palette], objet: '', apercu: '', liste: null, etape: null, programmee: false }
}

/** Le même modèle ne change rien : rechoisir l'actuel n'efface pas la lettre. */
export function changerModele(b: Brouillon, modele: Modele): Brouillon {
  return modele === b.lettre.modele ? b : { ...b, lettre: contenuNeuf(modele) }
}

/** La lettre a-t-elle été écrite, ou est-elle encore celle du modèle ? */
export function lettreEcrite(b: Brouillon): boolean {
  return JSON.stringify(b.lettre) !== JSON.stringify(contenuNeuf(b.lettre.modele))
}

function textes(valeur: unknown): string[] {
  if (typeof valeur === 'string') return [valeur]
  if (Array.isArray(valeur)) return valeur.flatMap(textes)
  if (typeof valeur === 'object' && valeur !== null) return Object.values(valeur).flatMap(textes)
  return []
}

/**
 * Ce qui vient encore du modèle et ne doit pas partir : les indications « {…} » (sauf « {prénom} », remplacé
 * à l'envoi) et les photos d'exemple.
 */
export function indicationsRestantes(lettre: Lettre): string[] {
  const tous = textes(lettre.contenu)
  const indications = tous.flatMap((t) => t.match(/\{(?!prénom\})[^{}]+\}/g) ?? [])
  const photos = tous.some((t) => t.includes('/missives/exemples/')) ? ['les photos d’exemple'] : []
  return [...new Set([...indications, ...photos])]
}

/** `zone` est un chemin pointé du contenu : « titre », « nouvelles.1.titre », « rupture.appel.lien ». */
export function changerZoneDeLettre(lettre: Lettre, zone: string, valeur: string): Lettre {
  const contenu: unknown = structuredClone(lettre.contenu)
  const cles = zone.split('.')
  const derniere = cles.pop()
  let ici = contenu
  for (const cle of cles) ici = (ici as Record<string, unknown>)[cle]
  if (derniere === undefined || typeof ici !== 'object' || ici === null) return lettre
  ;(ici as Record<string, unknown>)[derniere] = valeur
  return { ...lettre, contenu } as Lettre
}

export function changerZone(b: Brouillon, zone: string, valeur: string): Brouillon {
  const lettre = changerZoneDeLettre(b.lettre, zone, valeur)
  return lettre === b.lettre ? b : { ...b, lettre }
}

function avecNouvelles(b: Brouillon, changer: (n: Nouvelle[]) => Nouvelle[]): Brouillon {
  if (b.lettre.modele !== 'missive') return b
  const nouvelles = changer([...b.lettre.contenu.nouvelles])
  if (nouvelles.length < 1 || nouvelles.length > NOUVELLES_MAX) return b
  return { ...b, lettre: { modele: 'missive', contenu: { ...b.lettre.contenu, nouvelles } } }
}

export function ajouterNouvelle(b: Brouillon): Brouillon {
  return avecNouvelles(b, (n) => [
    ...n,
    { titre: 'UNE NOUVELLE', texte: '{Deux phrases, et un lien si besoin.}', appel: { texte: 'EN SAVOIR PLUS', lien: 'https://runesdechene.com' } },
  ])
}

export function supprimerNouvelle(b: Brouillon, i: number): Brouillon {
  return avecNouvelles(b, (n) => n.filter((_, j) => j !== i))
}

export function deplacerNouvelle(b: Brouillon, de: number, vers: number): Brouillon {
  return avecNouvelles(b, (n) => {
    const [nouvelle] = n.splice(de, 1)
    if (nouvelle) n.splice(vers, 0, nouvelle)
    return n
  })
}
