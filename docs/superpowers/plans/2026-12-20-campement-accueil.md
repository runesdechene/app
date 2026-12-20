# Le Campement, accueil de l'appli : la scène, les quêtes, le Registre

> Validé en maquette par Uriel le 20/12/2026. Décisions : `_État.md` d'Explore dans le vault, les
> lignes du 20/12 (« Le Campement montre la vie… », « …devient l'accueil… », « …a un second
> paysage… », « Un avatar par défaut… »). Spec de fond : `docs/superpowers/specs/2026-10-22-campement-design.md`.
> Règles des maquettes : `.claude/rules/maquettes.md` (DA douce, rien d'opaque, pas d'italique).
> *[mon choix]* = décision de Claude, à relire.

## La maquette fait foi

Artifact « Le Campement — le fil épuré » (slug `0ffc9cdf-108c-4d9c-81de-b5de442bca8b`). Chaque
planche se lit avec `list_files` puis `read_file` (chemin `project/<Planche>.dc.html`). Le HTML
porte tout : CSS, SVG du décor, textes, gestes en JS. **On reprend ses valeurs, on ne les réinvente
pas** ; les couleurs se ramènent aux jetons de `packages/da/tokens.css`.

| Planche | Ce qu'elle montre |
| --- | --- |
| `Tour-du-feu` | Le camp entier : barre du haut, nouvelles, « Autour du feu », décor, deux paysages |
| `Visiteur` | Le même camp sans Fragment : cadenas sur la flèche, fenêtre « Plus loin, c'est le camp des Porteurs » |
| `Quetes-sans-photo`, `Quete-ouverte` | La bulle « Tableau de Quêtes », la feuille d'une quête |
| `Lancer-quete` | « Lancer ma quête » : photo, titre, description, quand (trois façons) |
| `Quetes-archives`, `Quetes-bilan` | Les archives (coche ou croix dans la phrase) ; le bilan du lendemain |
| `Ratelier` | Le râtelier gris, son sablier, sa bulle « Quelque chose se trame par ici » |
| `Registre` | Le Registre ouvert depuis la droite, la bande des conversations |

**Hors de ce plan** tant qu'Uriel ne les a pas confirmées : `Stand` (la tente de la marque et ses
états), `Feux` (le feu qui grandit avec la journée), `Decouverte-plus`, `Reliure`,
`Sondage-cinquante`, et les planches plus anciennes. **Proposé, pas confirmé** : une quête sans date
dure un mois ; « Retirer ma quête ». À trancher avant la tranche 5.

## Règles du chantier

- Une branche par tranche, depuis `main` : `feat/campement-accueil-<n>`.
- Lire d'abord : `CLAUDE.md` du dépôt et de `apps/web-v2`, `.claude/rules/` (`v2.md`,
  `deploiement.md`), `apps/web-v2/src/features/campement/README.md`, Graphify.
- **Réutiliser ce qui existe** : `vie_du_camp()` (mig 649), `useCamp`, `Presence`, `TchatDuFeu`,
  `Registre`, `ListeMurmures`, `Conversation`, `useFils`, `Avatar`, `Pastille`, `Emotions`,
  `Feuille`, `Segments`. Le Registre ne se redessine pas : la maquette le reprend tel quel.
- Le Campement reste **fermé aux admins et testeurs** (`_essai_du_camp`, `bientot`). L'ouvrir à
  tous est la décision d'Uriel, pas une tâche de ce plan.
- Migrations numérotées, `-- WHY:` en tête, `CREATE OR REPLACE` depuis la définition live.
- Fin de chaque tranche : tests, `pnpm build`, parcours testé au navigateur en 390×844 **et** sur PC,
  commit Conventional Commits.

## Supervision

La session qui construit rend compte à la session qui a écrit ce plan, et attend son accord :

1. **Avant toute migration appliquée en prod** : le SQL complet.
2. **À la fin de chaque tranche** : ce qui marche, les captures 390×844, le diff résumé, les
   *[mes choix]*. Puis elle s'arrête jusqu'à l'accord.
3. **Avant tout déploiement Netlify** : jamais sans accord explicite.

Une question qui revient à Uriel (un goût, une règle du jeu) passe par la session de supervision,
jamais en devinant.

## Tranche 1 — La coquille : le Campement devient l'accueil

- Barre du bas : Campement (icône d'Accueil, active) · Carte · « + » · Codex · Compte
  (`app/shell/TabBar`). Messages quitte la barre.
- En-tête du camp : logotype, scanner, cloche, et la goutte du Registre (icône Messages, pastille
  comme `BulleDuTchat` d'`EnTete` : rouge pour moi, point brun pour la communauté).
- La goutte ouvre le Registre (`?tchat=…`, `TchatDuFeu` tel qu'il est).
- Où vont les anciennes entrées (onglet Messages, entrée à trois portes, Accueil) : relever chaque
  lien, n'en casser aucun, rendre la liste à la supervision.

## Tranche 2 — La scène

- **Décor vectoriel** en un seul SVG pour les deux paysages (`viewBox 0 0 780 320`) : le fondu
  `mask-image` d'un SVG par paysage coupait le grand sapin à leur raccord. Repris de la maquette,
  rangé dans `assets/ui/` ou un composant `Decor` sans état. Animations (flammes, fumée,
  étincelles, vent) désactivées en `prefers-reduced-motion`.
- **Les deux paysages** : flèches et glissement du doigt sur le décor seulement ; tout ce qui est
  posé dans le décor glisse d'un bloc (`translate: -390px`).
- **Les nouvelles** en carrousel (une carte au centre, la première calée à gauche) depuis
  `vie_du_camp()` : nouveau lieu (photo redessinée), haut fait (la coupe), nouveau Porteur
  (« Souhaiter la bienvenue »), récit (reliure ou photo). Gestes : écrire (ouvre le Registre avec
  `@Nom ` déjà dans le champ), réagir (`Emotions` : toucher applaudit, appui long la palette).
- **Autour du feu** : `Presence`, telle que la maquette la pose ; braises autour de qui a un récit de
  moins de sept jours. **Toucher une tête ouvre sa petite bulle** (pointe vers la tête, parchemin,
  boutons translucides) : « Voir son profil », « Lui écrire » (ouvre ses Murmures à côté du camp).
- Le panneau « ? » ouvre la question du camp (le sondage officiel), dans sa bulle à pointe.
- Le feu ouvre la feuille « Aujourd'hui au camp » (les visites du jour) ; son second onglet, le
  Panthéon, est la tranche 6.

## Tranche 3 — Le Registre du camp

- La bande de `TchatDuFeu` : les canaux (Tout le monde, Bugs, Camp), le filet, puis **seulement les
  gens avec qui on a déjà parlé** (`useFils`), du dernier échange au plus ancien, les non-lus en
  tête, point vert si en ligne. **Le rond des Murmures disparaît**, et avec lui la liste
  (`?tchat=murmures`) : code mort supprimé dans le même commit.
- « Lui écrire » sur quelqu'un de nouveau : sa conversation vide (« Rien n'a encore été dit. »),
  sa tête entre dans la bande dès le premier murmure *[mon choix : dès l'ouverture, comme la
  maquette ? à trancher par la supervision]*.
- Sans Fragment, pas de bulle CAMP : on arrive sur « Tout le monde ».

## Tranche 4 — Le visiteur

- Sans Fragment, la flèche porte un cadenas ; elle, le glissement et le second paysage ouvrent la
  fenêtre « Plus loin, c'est le camp des Porteurs » (photo des Porteurs sous un voile, braises, trois
  gains dessinés, « Rejoindre la Confrérie », « J'ai déjà un Fragment » vers `/scan`). Reprend la
  porte existante (`Porte`) là où c'est la même chose.
- Le camp de devant reste lisible par tous : c'est l'accueil.

## Tranche 5 — Le tableau de quêtes

Base (une migration) :
- Table `quetes` : auteur, titre (32 signes), description (280, facultative), photo (facultative,
  `place-images`), quand (`jour` | `limite` | `periode` | rien) et ses dates, `fin` calculée,
  issue (`reussie` | `echouee` | null), souvenir (photo, vidéo ou audio), dates de création et de
  modification. **Une quête par personne**, plusieurs pour la marque (rôle de l'équipe).
- RPC par `_au_camp`, réservées aux Porteurs : le tableau (en cours, la marque épinglée en
  haut ; puis les autres), les archives, lancer, modifier, le bilan, le souvenir.
- Une quête quitte le tableau **le lendemain** de sa date ou de la fin de sa période ; ce jour-là
  son auteur reçoit la question du bilan (dans le tableau, en tête de liste).
- **Annonce dans le canal Camp** du Registre à son lancement : à dessiner d'abord, rien avant
  l'accord d'Uriel.

Front :
- Le tableau dans sa bulle à pointe : une quête avec photo a la photo en fond (comme celle de la
  marque) ; sans photo, une ligne = une image et deux lignes de texte. Le geste « écrire »
  ouvre le Registre avec `@Nom `.
- Toucher une quête ouvre sa feuille (photo, description, « Écrire à … » ou « Modifier ma quête »).
- « Lancer ma quête » : photo, titre, description, quand en trois façons (un jour, jusqu'au, une
  période), la règle du lendemain dite en une phrase.
- Archives : bouton « Archives » encadré, fin, à droite du titre ; chaque ligne « ✓ Gautier,
  réussie le 28 novembre » (icône au trait, `--color-pilule-texte`, dans la phrase).
- Bilan : « C'était hier. Ta quête a réussi ? », Réussie / Échouée, puis le souvenir.

## Tranche 6 — Le Panthéon et la feuille du feu

- Second onglet de la feuille du feu, ouvert à tous : le nombre de Porteurs, l'éventail des motifs
  du premier, les collections (classement par nombre de Fragments), les plus anciens Porteurs.
  Une RPC qui lit `user_fragments` (Fragments visibles).

## Tranche 7 — Le râtelier

- Le râtelier en nuances de gris, un sablier translucide dessus ; il ouvre sa petite bulle
  « Quelque chose se trame par ici. Bientôt, une boutique réservée aux Porteurs ». Rien d'autre
  tant que la boutique n'existe pas.

## Tranche 8 — L'avatar par défaut

- « lui », « elle », le corbeau (les deux motifs North Wanderers), fond tiré de la première lettre
  (sept couleurs, pas de marron), sans bordure. Ordre : le choix dans les réglages, sinon le
  prénom (liste de l'INSEE ; Shopify pour la vente en ligne), sinon le corbeau. Piège :
  `users.title_gender` vaut « m » d'office, seul « f » est un vrai choix. Dans `Avatar`, partout.

## Fin

`_État.md` du vault mis à jour (une ligne par décision prise en route), `.claude/rules/` si un
piège a été payé, push de la branche, compte rendu final à la supervision.
