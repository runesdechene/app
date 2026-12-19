# campement

La zone des Porteurs (spec `docs/superpowers/specs/2026-10-22-campement-design.md`). Tranche 1 :
la porte et les récits (migrations 613-615). Tranche 2 : la page « Le camp », au bout du fil
(migration 616). Tranche 3 : une seule entrée (`_au_camp`) et le sondage d'un récit
(migration 617 ; signé Runes de Chêne par l'équipe, 646 ; seul, sans récit, 647), l'énigme (618), la vidéo et « Sur la Carte » (619). Tranche 4 : l'ordinateur, le
camp à la place de la carte et le récit en grand. Puis réagir au mot d'un autre, devant le camp ou
en murmure (migration 622) ; répondre à un mot au Registre, canal du Campement (migration 629).

- `api/` — `campement()` (le fil, l'archive, ou la porte), `partager_recit`, `lever_chope`,
  `retirer_recit` ; `lireCampement` prouve la forme reçue. `camp.ts` : `le_camp()`, `passer_au_feu`,
  `poser_mot`, `retirer_mot`, `lever_chope_fait`, `reagir_au_mot`, `repondre_au_mot`, `repondre_au_registre` (mig 629) ; `lireCamp` prouve la forme reçue.
- `hooks/` — le fil et les gestes sur un récit (`useCampement`), l'archive par pages
  (`useTousLesRecits`), le micro (`useEnregistreur`), la page du camp et ses gestes (`useCamp`).
- `components/` — `CampementScreen` (porte, fil au téléphone, `CampSurPC` sur ordinateur ; par-dessus,
  `Conteur`, les récits de la semaine d'un conteur lus à la suite ; au téléphone, `TchatDuFeu`, le
  Registre à côté d'une bande de portraits, posé par la coquille),
  `EnTete`, `Porte`, `Fil`, `Recit` (plein écran, et `Voix`), `Partager` (la page d'ajout),
  `TousLesRecits` ; `Camp` (la page du camp) avec `CoinDuFeu` (et la feuille d'un mot,
  `ReagirAuMot` ; `MotVoix`), `MotAuCamp`, `SondagesDuCamp` et `HautsFaits`.
