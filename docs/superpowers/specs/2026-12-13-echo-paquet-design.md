# Écho devient un paquet — conception

> 13/12/2026. Écho sort du Hub vers sa version maîtresse, le dépôt privé `runesdechene/echo`. Chaque projet
> l'installe à une version donnée et se met à jour en une commande, migrations comprises. Le Hub est le premier
> client ; rien ne change pour lui en production. Ogham viendra ensuite (hors de ce chantier).
> Point de départ : `apps/hub-v2/src/features/echo/INSTALLER.md`. **Statut : validée par Uriel le 13/12/2026 ; extraite le même jour (v1.0.2, la commande est `runes-echo` : `pnpm echo` lance celle du shell sous Windows).**

## 1. Le constat qui décide de tout

Le code d'Écho est presque déjà séparable : `features/echo` et `features/missives` n'importent du Hub que des
outils génériques (`@/shared/ui`, le client Supabase, `appelerFonction`, l'envoi d'images, les dates), et le
moteur de lettres est déjà un paquet (`@runes/missives`).

**La base, elle, ne l'est pas.** Écho y parle directement aux tables de Runes de Chêne :

- `users` (identifiant `varchar`, `email_address`, `first_name`, `accord_nouvelles*`, `supprime_le`) est lu par
  `missives_preparer`, `missives_prendre_lot`, `missives_terminer`, `_suite_permet`, `_inscrire`, `hub_listes`,
  `echo_reponses`, et écrit par trois fonctions Netlify (désabonnement, rebond, plainte) ;
- `_liste_membres` définit les cinq listes avec `user_fragments` et `ambassadeurs` ;
- les suites s'allument sur `purchase_log` (Shopify) et sur `users.account_source` ;
- le réveil lit son adresse dans `app_settings` ;
- les clés étrangères pointent vers `users(id)`.

Ogham a sa propre base, sans `users` ni Fragments. **La frontière se trace donc d'abord dans la base** : un
contrat court que chaque projet remplit chez lui, le *branchement*.

## 2. Les trois tas

### Écho (part dans `runesdechene/echo`)

| Quoi | D'où |
|---|---|
| Le cadre, l'aperçu, les réponses, la signature, les messages automatiques, le choix du modèle et du thème, `tokens.css` | `src/features/echo/` (sauf `lib/modeles.ts`, `lib/skins.ts` → réglage) |
| L'éditeur, les lettres envoyées, les listes (comptes et accords) | `src/features/missives/` : `Ecrire`, `Reglages`, `Envois`, `Listes` (sans le bloc ambassadeurs), `Pastilles`, leurs `api/`, `hooks/`, `lib/` |
| Le moteur de lettres : modèles, briques, rendu, thèmes, délivrabilité, photos, titres | `packages/missives/` (sauf `questionnaire.ts` → Hub ; `exemples.ts` et `PALETTES` → réglage) |
| Les outils d'écran qu'Écho emprunte | copies dans le paquet : `Alerte`, `Balise`, `Bloc`, `Bouton`, `BoutonIcone`, `ChampDeRecherche`, `Choix`, `ChoixSegmente`, `EnTeteDePage`, `Pastille`, `TitreDeSection` (~1 100 lignes), `dates`, `envoi`, `fonctions`. Le Hub garde les siens pour ses autres écrans. |
| Le serveur | `missives-envoyer`, `missives-essai`, `missives-desabonnement`, `resend-webhook`, `echo-repondre` ; `lib/` : `echo`, `echo-recevoir`, `echo-repondre`, `echo-signature`, `missive`, `resend`, `jeton`, copies de `rest` et `admin` |
| Les tests de tout ce qui précède | `*.test.ts(x)` voisins, `netlify/{echo,echo-recevoir,echo-repondre,missive-liens,missives-desabonnement,missives-envoyer}.test.ts` |
| La base | tables `missives`, `missive_envois`, `suites`, `suite_etapes`, `suite_inscriptions`, `echo_reponses`, `echo_messages`, `echo_envois_reponses`, `echo_signature`, le stockage `missives` et ses règles ; les fonctions `missives_*`, `suites_preparer`, `_suite_permet`, `_inscrire`, `_reveiller_missives`, `hub_listes`, `hub_envois`, `hub_enregistrer_missive`, `hub_programmer_missive`, `hub_supprimer_missive`, `hub_suites`, `hub_activer_suite`, `hub_ajouter_etape`, `hub_regler_etape`, `hub_retirer_etape`, `echo_*` ; la tâche `pg_cron` `missives_envoi` |

Les noms restent ceux d'aujourd'hui, `hub_*` compris : les renommer casserait le Hub, et les migrations ne font
qu'ajouter. Les adresses des fonctions Netlify ne bougent pas non plus (Resend et le réveil les connaissent).

### Propre au Hub (reste dans `App - Runes de Chêne`)

- **Les fiches et l'accord** : les colonnes `accord_nouvelles*` de `users`, `donner_accord_nouvelles`,
  `mon_accord_nouvelles`, `lib/accord.ts` (Hub ↔ Shopify, la dernière action gagne).
- **Shopify** : `lib/shopify.ts` (`desabonnerChezShopify`), les webhooks et la synchro, `purchase_log`.
- **Les listes de Runes de Chêne** : `_liste_membres` (Fragments, ambassadeurs), `ambassadeurs` et
  `hub_ambassadeur(s)`, `hub_retirer_ambassadeur`, le bloc ambassadeurs de l'écran Listes.
- **Les déclencheurs des suites** : `_suites_depuis_achat` (sur `purchase_log`), `_suites_depuis_users`, et les
  trois suites elles-mêmes (Bienvenue, Bienvenue du stand, Après le premier achat), qui sont des lignes.
- **« Dis-nous qui tu es »** : `portraits`, `questionnaire_demandes`, `questionnaire_repondre`, l'anniversaire,
  `hub_qui_sont_ils`, l'écran `QuiSontIls`, la fonction `questionnaire`, `packages/missives/src/questionnaire.ts`.
- **La fiche d'un compte** : `hub_ses_missives` et l'onglet « Ses missives » de Communauté (ils lisent les tables
  d'Écho, qui sont un contrat stable).
- `netlify.toml` : la redirection `/lettre-images/*` vers son Supabase, la minute accordée à `missives-envoyer`.

### Le réglage du projet (un fichier, plus le branchement)

`echo.reglage.ts`, à la racine de l'appli, lu par les écrans **et** par les fonctions Netlify :

| Réglage | Hub aujourd'hui |
|---|---|
| `nom` (menu) | « Runes de Chêne » (`CoquilleEcho.tsx`) |
| `modeles` proposés et leurs noms | `lib/modeles.ts` |
| `palettes` (thèmes des lettres) | `PALETTES` de `couleurs.ts`, Spécial Décembre compris ; défaut du paquet : `skins.ts` (papier, lin, encre, ardoise) |
| `exemples` (textes d'exemple par modèle) | `exemples.ts` |
| `expediteur`, `reponses`, `site` | `lib/adresses.ts` |
| `domaine` de réception | `DOMAINE`, aujourd'hui écrit deux fois (`echo-recevoir.ts`, `resend-webhook.ts`) |
| `liensSuivis` (liens qui reçoivent leur origine) | `LIEN_BOUTIQUE` de `missive.ts` |
| `prenomsParDefaut` (« Un Voyageur », « Client Shopify »…) | `missives-essai.ts`, `questionnaire.ts` |
| `lienQuestionnaire?` (facultatif) | `/qui-es-tu?j=…` |

Ce qui ne se met pas dans un fichier de données se passe en paramètre, à l'endroit où le projet branche Écho :

- **écrans** : `<CoquilleEcho pagesEnPlus={[{ chemin: 'qui-sont-ils', titre: 'Qui sont-ils', Component: QuiSontIls }]} />`
  et `<Listes enPlus={<Ambassadeurs />} />` ;
- **serveur** : `resendWebhook({ apresRetraitAccord: desabonnerChezShopify })`, idem pour le désabonnement et la
  réception (le mailto de désabonnement).

La signature et le message de première réponse restent dans la base (pages d'Écho), éteints à la création.

## 3. Le branchement (le contrat de base)

Un fichier SQL que **le projet écrit chez lui**, à partir d'un modèle fourni par le paquet. Il dit à Écho qui
sont les personnes, quelles sont les listes, et comment on retire un accord. C'est tout ce qu'Écho sait du projet.

```sql
-- echo_personnes : qui peut recevoir une lettre.
--   id text, email text, prenom text, accord boolean, supprimee boolean
CREATE VIEW public.echo_personnes AS
  SELECT id, email_address AS email, first_name AS prenom, accord_nouvelles AS accord, supprime_le IS NOT NULL AS supprimee
    FROM public.users;

-- echo_listes() : les listes proposées, dans l'ordre (cle, nom).
-- echo_liste_membres(p_liste text) RETURNS TABLE(personne text) : les membres, accord ou non.
--   Hub : enveloppe _liste_membres.
-- echo_retirer_accord(p_personne text, p_le timestamptz, p_porte text) : désabonnement, rebond, plainte.
--   Hub : l'UPDATE que les fonctions Netlify font aujourd'hui en REST (colonnesAccord).
-- echo_url_envoi() RETURNS text : l'adresse que le réveil appelle. Hub : app_settings.missives_envoi_url.
-- _is_admin() et _refus(text, text) : le Hub les a déjà ; un projet neuf les écrit.
```

Les clés étrangères vers les personnes sont du branchement aussi : le Hub garde les siennes vers `users(id)` ; un
projet neuf ajoute les siennes (ou un déclencheur à la suppression si ses identifiants ne sont pas du texte).
Les suites se déclenchent par le projet : il appelle `_inscrire(personne, suite)` où il veut (le Hub le fait déjà
depuis ses deux déclencheurs).

## 4. Le dépôt `runesdechene/echo`

```
package.json          @runesdechene/echo, version 1.0.0, bin « echo »
src/ecrans/           le front (ex features/echo + features/missives), ses outils d'écran, tokens.css
src/lettres/          le moteur (ex packages/missives)
src/serveur/          les fonctions, en fabriques : export const handler = resendWebhook(reglage, { … })
migrations/           0001_socle.sql, puis 0002_…, jamais modifiées une fois publiées
modeles/              branchement.sql, echo.reglage.ts, les fichiers de fonctions Netlify (trois lignes chacun)
bin/echo.mjs          installer / mettre-a-jour
INSTALLER.md          l'actuel, mis à jour (devient la base du skill d'installation)
CHANGELOG.md          par version : ce qui change, les migrations qui viennent, ce qu'il reste à faire à la main
```

Trois entrées : `@runesdechene/echo` (écrans), `@runesdechene/echo/lettres`, `@runesdechene/echo/serveur`.
Le paquet est livré en sources TypeScript, comme `@runes/missives` aujourd'hui : Vite les compile
(`optimizeDeps.exclude: ['@runesdechene/echo']`), et les fonctions Netlify sont empaquetées par esbuild, comme
`missives-envoyer` l'est déjà (le piège des liens pnpm du 23/10 vaut aussi pour `node_modules`).

**Le socle** (`0001_socle.sql`) est l'état live d'Écho dans la base du Hub au moment de l'extraction, copié depuis
la prod (jamais depuis les fichiers 539–605), où chaque lecture de `users` devient `echo_personnes`, chaque appel à
`_liste_membres` devient `echo_liste_membres`, et l'adresse du réveil vient de `echo_url_envoi()`. Il est
rejouable : `CREATE TABLE IF NOT EXISTS`, `ADD COLUMN IF NOT EXISTS`, `CREATE OR REPLACE FUNCTION`, règles et
déclencheurs créés seulement s'ils manquent. Sur le Hub, il ne crée rien ; il réécrit les fonctions à l'identique,
sauf qu'elles passent par le branchement. Pour un projet neuf, il crée tout. Les listes ne sont plus figées par un
`CHECK` dans le socle (les clés viennent de `echo_listes()`) ; le Hub garde le sien, sans effet.

## 5. Installer et se mettre à jour

Le paquet s'installe depuis GitHub, à un numéro donné :

```
"@runesdechene/echo": "github:runesdechene/echo#v1.0.0"
```

Le dépôt est privé : la machine qui construit doit pouvoir le lire. Le Hub se construit sur la machine d'Uriel
(Netlify manuel, `--no-build`), qui a déjà accès à GitHub : rien à ajouter.

**Une commande**, depuis l'appli du projet :

```
pnpm runes-echo mettre-a-jour 1.1.0
```

1. pose `github:runesdechene/echo#v1.1.0` dans `package.json` et installe ;
2. copie dans `supabase/migrations/` chaque migration d'Écho que le projet n'a pas encore, sous le numéro suivant
   du projet : `607_echo_0002_….sql`. Le nom porte le numéro d'Écho : c'est ainsi qu'on sait ce qui est déjà là ;
3. lance `npx supabase db push --linked`, qui montre la liste et demande confirmation (le canal unique ne change
   pas) ;
4. rappelle ce qui reste à la main, lu dans `CHANGELOG.md` : `gen:types`, build, déploiement.

`pnpm runes-echo installer 1.0.0` fait la même chose la première fois, et pose en plus `echo.reglage.ts`,
`branchement.sql` (numéroté avant le socle, à remplir avant le `db push`) et les fichiers des fonctions Netlify.

Règles de version : un numéro par version validée, tag `vX.Y.Z` sur `main`. Une migration publiée ne se modifie
plus. Elles ne font qu'ajouter ; ce qui doit disparaître attend une version majeure, et le `CHANGELOG` le dit.

**Modifier Écho** : on travaille dans le clone `runesdechene/echo`, branché sur le Hub le temps du travail
(`pnpm link ../../../echo` depuis `apps/hub-v2`) ; on vérifie dans le Hub ; on pousse, on pose le tag, et le Hub
revient au paquet par `pnpm runes-echo mettre-a-jour`.

## 6. Le Hub, premier client — le chemin (étape 2)

1. Créer le dépôt à partir du code tel qu'il est sur `main` (`94315bb3` compris), **pousser dès le premier
   commit**.
2. Y poser les coutures : réglage, paramètres `pagesEnPlus` / `enPlus` / `apresRetraitAccord`, lectures serveur
   par `echo_personnes` et `echo_retirer_accord`. Tests du paquet verts.
3. Écrire le socle depuis la définition live (une requête `pg_get_functiondef` par fonction, en lecture seule).
4. Dans le Hub : `606_echo_branchement.sql` et `607_echo_0001_socle.sql`. **Ils touchent la prod** (une vue, quatre
   petites fonctions ; toutes les fonctions d'Écho réécrites, dont huit seulement changent de source :
   `missives_preparer`, `missives_prendre_lot`, `missives_terminer`, `_suite_permet`, `_inscrire`, `hub_listes`,
   `echo_reponses`, `_reveiller_missives`) : je les montre à Uriel et
   j'attends son accord avant le `db push`. Avant et après : comptes de `hub_listes()`, nombre de lignes de
   `echo_reponses()`, membres de chaque liste — ils doivent être identiques.
5. Le Hub importe `@runesdechene/echo` ; `features/echo`, les écrans d'Écho de `features/missives`,
   `packages/missives` et les fonctions déménagées sont **supprimés** dans le même commit. Ce qui reste au Hub
   (`QuiSontIls`, `questionnaire.ts`, les ambassadeurs) est rangé chez lui.
6. `pnpm dev` : écrire une lettre, l'aperçu, les réponses, la signature, les automatiques, Qui sont-ils —
   **sans rien envoyer**. Puis `pnpm build` et les tests du Hub.
7. Tag `v1.0.0`, le Hub passe sur `github:runesdechene/echo#v1.0.0`.
8. Le déploiement Netlify reste à Uriel.

## 7. Ce que je ne fais pas

- Pas d'envoi d'e-mail, pas d'essai, pas de message de première réponse allumé.
- Pas de renommage (`hub_*`, `missives-*`, les tables) : rien ne casse pour gagner de l'élégance.
- Pas d'outil de migration maison au-delà de la copie numérotée : `supabase db push` reste le seul canal.
- Pas de publication sur npm, pas de build du paquet en `dist` : le paquet est privé et ses deux clients
  compilent déjà du TypeScript.
- Ogham n'est pas touché ; le branchement est écrit pour qu'il puisse le remplir, sans l'essayer.

## 8. Ce qu'Uriel décide

1. **Le Hub passe-t-il par le branchement dès la v1.0.0** (étape 6.4, une migration en prod, comportement
   identique) ? Ma recommandation : oui. Sinon le Hub tourne sur des fonctions qui lisent `users` pendant que le
   paquet en décrit d'autres, et la première mise à jour qui touche l'une d'elles le surprendra.
2. **« Dis-nous qui tu es » reste au Hub** (classé propre à Runes de Chêne : époques, collections). D'accord ?
3. **Les ambassadeurs restent au Hub** (Écho n'a pas de « liste à la main » générique pour l'instant). D'accord ?
4. Le nom du paquet : `@runesdechene/echo`.
