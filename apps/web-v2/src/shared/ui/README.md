# ui — les briques d'interface

Toute brique vit ici **et** sur la page `/v2/da` — un test échoue sinon. Aucune ne parle à
Supabase ; aucune n'écrit une valeur visuelle en dur (Stylelint).

- `Text` — les douze styles de texte (`textVariants.ts`). Le seul moyen d'écrire du texte stylé.
- `Button` — principal, secondaire, discret ; état désactivé.
- `IconButton` — bouton rond à icône, libellé pour les lecteurs d'écran.
- `Pastille` — non-lus : rien à zéro, « 9+ » au-delà de 9.
- `EmptyState` — le message centré d'un écran encore vide.
- `Avatar` — photo ronde, ou l'initiale ; petit (menu) ou grand (profil).
- `Interrupteur` — le switch des Préférences ; `role="switch"`.
- `Feuille` — le panneau qui monte du bas (au centre sur PC) ; voile et Échap ferment.
- `Question` — la feuille qui pose une question : un titre, une phrase, les choix (nouvelle
  version, invitations, brouillons d'Ajouter). Les boutons arrivent en enfants.
- `racineDesFeuilles.ts` — où les feuilles se posent (la coquille) : leur voile couvre toute l'app.
- `Champ` — saisie avec libellé, aide et limite tenue à la frappe.
- `PastilleChoix` — un titre porté : en lecture, ou à choisir.
- `BilleType` — la bille d'un type de lieu : sa couleur, son icône en blanc (Accueil, Ajouter).
- `Envols` — les cœurs qui s'envolent d'un bouton, un par toucher (saluts, cœurs d'un lieu).
- `Segments` — un choix exclusif en segments ; la zone éclairée glisse sous le choix.
- `PlanSatellite` — le plan satellite d'un endroit (pose d'un pin, étape « Où » de l'ajout).
- `Carnet`, `EcrireAuCarnet` — un carnet de mots (réponses, photos, un cœur par personne) et son
  champ d'écriture : sous la fiche d'un lieu et sous une mise à jour. Il reçoit le carnet et les actions.
- `PastilleCoeurs`, `FeuilleDesCoeurs` — les cœurs à volonté et la feuille de ceux qui en ont envoyé :
  un lieu et une mise à jour.
- `Emotions` — `PastilleEmotions`, `Palette`, `Signe` : une émotion par personne, l'applaudissement
  par défaut ; un toucher applaudit, un appui long choisit (`useReagir`). Récits, hauts faits, mots
  du coin du feu, messages du Registre (migration 630).
- `TexteAvecLiens` — un texte d'Explorateur, ses liens https et @mentions cliquables (présentation
  d'un profil, récit et infos d'un lieu).
