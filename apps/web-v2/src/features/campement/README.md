# campement

La zone des Porteurs (spec `docs/superpowers/specs/2026-10-22-campement-design.md`). Tranche 1 :
la porte et les récits (migration 613).

- `api/` — `campement()` (le fil, l'archive, ou la porte), `partager_recit`, `lever_chope`,
  `retirer_recit` ; `lireCampement` prouve la forme reçue.
- `hooks/` — le fil et les gestes sur un récit (`useCampement`), l'archive par pages
  (`useTousLesRecits`), le micro (`useEnregistreur`).
- `lib/emotions.ts` — les huit émotions d'un récit.
- `components/` — `CampementScreen` (porte ou fil), `Porte`, `Fil`, `Recit` (plein écran, et
  `Voix`), `Partager` (la page d'ajout), `TousLesRecits`.
