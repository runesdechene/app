/**
 * QUOI     — qui signe un récit : son auteur, ou « Runes de Chêne » quand son sondage est officiel.
 * POURQUOI — un sondage officiel parle au nom de la marque, pas de qui l'a posé (Uriel, 18/12).
 */
import embleme from '@/assets/ui/embleme.png'
import type { Recit } from '../api/lireCampement'

export const RUNES_DE_CHENE = { nom: 'Runes de Chêne', avatar: embleme }

export const signataire = (r: Recit): { nom: string; avatar: string | null } =>
  r.sondage?.officiel ? RUNES_DE_CHENE : r.auteur
