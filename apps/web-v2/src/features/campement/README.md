# campement

La zone des Porteurs (spec `docs/superpowers/specs/2026-10-22-campement-design.md`). Tranche 1 :
la porte et les récits (migrations 613-615). Tranche 2 : la page « Le camp », au bout du fil
(migration 616). Tranche 3 : une seule entrée (`_au_camp`) et le sondage d'un récit
(migration 617 ; signé Runes de Chêne par l'équipe, 646 ; seul, sans récit, 647), l'énigme (618), la vidéo et « Sur la Carte » (619). Tranche 4 : l'ordinateur, le
camp à la place de la carte et le récit en grand. Le 20/12, le coin du feu, les
mots et les statuts laissent la place à la vie du camp (migration 649). Le 20/12 (plan `2026-12-20-campement-accueil`),
le camp devient l'accueil au téléphone ; ouvert à tous le 21/12 (migration 658), l'essai est retiré le 23/12 (672) : la goutte du Registre est dans la coquille.

- `api/` — `campement()` (le fil, l'archive, ou la porte), `partager_recit`, `lever_chope`,
  `retirer_recit` ; `lireCampement` prouve la forme reçue. `camp.ts` : `vie_du_camp()`, `passer_au_feu`,
  `reagir_au_fait` ; `lireCamp` prouve la forme reçue.
- `hooks/` — le fil et les gestes sur un récit (`useCampement`), l'archive par pages
  (`useTousLesRecits`), le micro (`useEnregistreur`), la page du camp et sa réaction (`useCamp`).
- `lib/bande.ts` — qui est dans la bande du Registre du camp (ceux avec qui on a parlé, non-lus en tête).
- `lib/nouvelles.ts` — le carrousel de la scène et qui a raconté cette semaine. `lib/activite.ts` — ce que
  dit une gélule de « L'activité ». `lib/passage.ts` — combien une tête d'« Autour du feu » a pâli.
  `lib/bulle.ts` — où poser la bulle d'une personne.
- `components/` — `Scene` (plan du 20/12, maquette PC du 21/12), posée par `Fil` au téléphone et par
  `CampSurPC` sur ordinateur (les deux paysages côte à côte, sous le titre) : `Nouvelles` (le carrousel),
  `Activite` (les gélules des petits faits), `AutourDuFeu` (les têtes), `Bulle` (la bulle d'une personne), le décor (`assets/ui/camp-decor.svg`, deux paysages), `QuestionDuCamp`
  (le panneau « ? ») et `AujourdhuiAuCamp` (le feu). `CampementScreen` (ouvert à tous, fil au téléphone, `CampSurPC` sur ordinateur ; par-dessus,
  `Conteur`, un récit en plein écran ; au téléphone, `TchatDuFeu`, le Registre à côté d'une bande de
  portraits, posé par la coquille), `Fil`, `Recit` (plein écran, et `Voix`),
  `Partager` (la page d'ajout), `Decouverte` (la feuille du « + » de la barre : un lieu ou un récit),
  `TousLesRecits`.
