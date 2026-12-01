/**
 * QUOI     — les skins de base d'Écho : des thèmes neutres, lisibles, pour un projet qui n'a pas encore les siens.
 * POURQUOI — sur un autre projet, on part de ceux-ci, puis on les reconstruit à son image : ils remplacent les
 *            PALETTES de Runes de Chêne dans le moteur (packages/missives/src/couleurs.ts). Voir INSTALLER.md.
 *            Chacun passe le contrôle de lisibilité du moteur (un test le garde).
 */
import type { Couleurs } from '@runes/missives'

export const SKINS_DE_BASE = {
  papier: { fond: '#f3eee4', titres: '#5b3f24', rupture: '#e2d8c6' },
  lin: { fond: '#ebe6dc', titres: '#3c4a3e', rupture: '#cfc8b8' },
  encre: { fond: '#1c1c1e', titres: '#e8e2d4', rupture: '#3a3a3d' },
  ardoise: { fond: '#22303a', titres: '#d8e1e8', rupture: '#3d5566' },
} satisfies Record<string, Couleurs>
