/**
 * QUOI     — ce que l'Aperçu d'Écho montre, tiré des listes et des lettres.
 */
import type { Lettre, Liste } from '../api/apercu'

export type Resume = {
  /** Les personnes de la liste « Tous » qui ont donné leur accord ; `null` si la liste manque. */
  abonnes: number | null
  /** Les lettres parties ou en cours, la plus récente en tête. */
  parties: Lettre[]
  /** La part des rebonds dans la dernière lettre partie ; `null` tant que rien n'est parti. */
  tauxDeRebonds: number | null
}

export function resumer(listes: Liste[], lettres: Lettre[]): Resume {
  const parties = lettres.filter((l) => l.statut === 'envoyee' || l.statut === 'en_cours')
  const derniere = parties[0]
  return {
    abonnes: listes.find((l) => l.cle === 'tous')?.avecAccord ?? null,
    parties,
    tauxDeRebonds: derniere && derniere.envoyes > 0 ? derniere.rebonds / derniere.envoyes : null,
  }
}
