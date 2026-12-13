---
paths:
  - "netlify.toml"
  - "package.json"
  - "**/*.config.*"
  - "supabase/functions/**"
---

# Déploiement, envois, notifications

> Tout ce qui sort de la machine : Netlify, e-mails, push.
> Regroupé le 25/09/2026 depuis la mémoire locale de Claude, pour que ce savoir
> voyage avec le dépôt au lieu de rester sur une seule machine.

## Sites Netlify et cycle de déploiement

Une machine fraîche n'a pas de `netlify link` (interactif) : toujours passer `--site <SITE_ID>`.

`npx netlify-cli` peut casser (« Cannot read properties of null (reading 'package') », 09/10/2026) :
la CLI est installée en global par pnpm, `netlify deploy …` avec les mêmes options passe.

| Site | SITE_ID | Domaine |
|---|---|---|
| `runesdechene` (Explore, `apps/web-v2` depuis la bascule du 07/10/2026) | `1b29da09-c7af-44bf-9c31-465bfaae9d74` | `app.runesdechene.com` |
| `rdc-hub-v2` (le Hub, `apps/hub-v2`, depuis la bascule du 16/10/2026) | `5d04dcdd-6374-4e8b-a0f4-fcef64a707f3` | `hub.runesdechene.com` |
| `hub-runesdechene` (l'ancien Hub, gardé en secours, à supprimer) | `d1cac03c-19a1-4b92-be72-fa3805428cd1` | `hub-runesdechene.netlify.app` |
| `rdc-seo-pages` | `5a5b9cb9-d330-41d7-a037-6bd65ac67eb9` | sert `/lieu/*` via rewrite |
| `runesdechene-demo` (borne) | `01d23d77-db08-4ecd-a0b6-f2b76035deb6` | `demo.runesdechene.com` — **abandonnée le 26/09/2026**, branche `demo-borne` supprimée : ne plus déployer |

- **Vérifier** : la page sert le build local (`curl -s https://app.runesdechene.com/ | grep -o
  'assets/index-[^"]*\.js'` = celui de `apps/web-v2/dist/index.html`), `curl -s …/sw.js | grep
  showNotification`, puis la version affichée dans le navigateur (deux rechargements).
- **Rollback éprouvé** : `git revert HEAD --no-edit`, rebuild, redeploy. Ou rollback Netlify en un clic.
- **Build Netlify** : pnpm 10 bloque le post-install d'esbuild → `onlyBuiltDependencies` +
  `packageManager` dans le `package.json` racine. Ne pas les retirer.

**Raccourcis (01/11/2026)** : `pnpm deploy:app` (monte et commite la version mineure, build, déploie, annonce la version ;
`scripts/deployer-app.mjs`) et `pnpm deploy:hub` (`scripts/deployer-hub.mjs`), depuis la racine. Les vérifications
ci-dessous restent à faire. Payé le jour même : Explore se désigne par son **nom** (son identifiant répond « Project
not found »), le Hub par son **identifiant** ; et `--dir` en chemin absolu dans les deux, sinon la CLI cherche `dist`
à la racine du dépôt.

## Explore se déploie depuis `apps/web-v2`, sur le site `runesdechene`

Depuis la bascule (07/10/2026, spec `docs/superpowers/specs/2026-10-07-v2-bascule-design.md`),
la V2 **est** `app.runesdechene.com`. Ses règles (seo-pages, vieilles adresses V1, `/v2/*`, en-tête
pour la boutique) vivent dans `apps/web-v2/netlify.toml`, que la CLI ne lit que dans le dossier
courant : déployée d'ailleurs, l'appli partirait sans elles (piège du 05/10 avec la V1).

**How to apply :** `pnpm build` dans `apps/web-v2`, puis `cd apps/web-v2 && npx netlify-cli deploy
--prod --no-build --dir="<chemin absolu>/apps/web-v2/dist" --site=runesdechene` (le nom ; en cas de
« Not Found », l'identifiant). Vérifier ensuite `/lieu/<slug>` → 200, `/v2/accueil` → 301 vers
`/accueil`, `/v2/sw.js` → 200 (le service worker qui retire l'ancienne inscription de `/v2/`).
Puis **annoncer la version** : `node scripts/sync-app-version.mjs` (écrit `app_settings.explore.version`
depuis `apps/web-v2/package.json`, avec `SUPABASE_SERVICE_ROLE_KEY` du `.env`). Sans elle, la
fenêtre « Une nouvelle version d'Explore est arrivée » ne force rien : seuls les téléphones dont
le service worker a vu la mise à jour la proposent.

## Le Hub : `--site=<ID>` et `--no-build`, jamais son nom

**Le piège** (07/10/2026, ancien Hub) : `--site=<nom>` sans `--no-build` lance un build Netlify qui
répond « Failed retrieving site data … Not Found ». Avec l'identifiant et `--no-build`, ça passe.

**How to apply :** `pnpm build` dans `apps/hub-v2`, puis
`cd apps/hub-v2 && netlify deploy --prod --no-build --dir "$PWD/dist" --functions "$PWD/netlify/functions" --site=5d04dcdd-6374-4e8b-a0f4-fcef64a707f3`.
Vérifier : `curl -s https://hub.runesdechene.com/ | grep -o 'assets/index-[^"]*\.js'` = celui de
`apps/hub-v2/dist/index.html` ; `/flyer` → 200 ; `POST /.netlify/functions/shopify-order-webhook`
sans signature → 401.

## Déplacer un domaine d'un site Netlify à un autre (bascule du Hub, 16/10/2026)

Un domaine n'appartient qu'à un site : l'ajouter au nouveau site tant que l'ancien le garde répond
« Unprocessable Entity ». D'abord le retirer de l'ancien (`netlify api updateSite --data
'{"site_id":"<ancien>","body":{"custom_domain":null}}'` — `null`, pas `""`, qui répond « Bad
Request »), puis l'ajouter au nouveau, aussitôt : entre les deux, le domaine ne répond plus. Le
CNAME qui pointe vers l'adresse `netlify.app` de l'ancien site n'empêche rien, Netlify aiguille sur
le domaine. La protection automatique de Claude Code refuse ce geste : Uriel le lance lui-même
(`! netlify api …`). Retour en arrière : le même geste dans l'autre sens.

## Netlify : créer un site, écrire une redirection

**Monorepo** : dans le dépôt, `netlify sites:create` (et d'autres commandes) ouvre un choix
interactif du projet et plante sans terminal. Créer un site par l'API, hors du dépôt :
`npx netlify-cli api createSiteInTeam --data '{"account_slug":"uriellahoussaye","body":{"name":"…"}}'`.

**Redirections Netlify : la barre finale ne compte pas.** Une règle `from = "/v2"` attrape aussi
`/v2/` : « /v2 → /v2/ » en 301 bouclait sur elle-même (30/09/2026, `/v2/` inaccessible juste
après le premier déploiement). Vérifier toute nouvelle redirection avec
`curl -sL -o /dev/null -w "%{http_code} %{num_redirects}" <url>`.

## V2 : monter la version avant chaque déploiement

La V2 affiche « Pythéas 1.0.0 » en bas de sa barre (et en bas des Préférences sur mobile) : Uriel
s'en sert pour savoir que le déploiement est arrivé (01/10/2026). Le numéro vient de
`apps/web-v2/package.json` (`version`), posé au build par Vite (`__VERSION__`).

**How to apply :** avant chaque `netlify deploy` de la V2, monter `version` — le dernier chiffre pour
une correction (1.0.1), celui du milieu pour une fonctionnalité (1.1.0) — puis `pnpm build`, puis
déployer. Le nom (Pythéas) vaut pour toute la 1.x ; une grande refonte change de nom et de premier
chiffre. Depuis 1.0.7, l'app cherche une nouvelle version toutes les heures et à chaque retour au
premier plan, et se recharge d'elle-même (`src/app/miseAJour.ts`) ; avant, l'app installée restait
coincée sur l'ancienne (Uriel, 01/10 : « toujours Pythéas 1.0.0 »).

## Netlify deploy — toujours chemin absolu

Toujours utiliser le chemin absolu pour `--dir` dans `netlify deploy`.

**Why:** Dans un monorepo pnpm, Netlify CLI résout `--dir=dist` depuis la racine du monorepo, PAS depuis le cwd. Ça plante à chaque fois. Déjà arrivé plusieurs fois et oublié à chaque fois.

**How to apply:** Quand on déploie avec `netlify deploy --prod`, toujours écrire le chemin complet :
```
npx netlify-cli deploy --prod --no-build --dir="$(git rev-parse --show-toplevel)/apps/seo-pages/dist" --site=<site-id>
```
Ne JAMAIS écrire `--dir=dist` seul.

**Spécifique au hub (et toute app avec Netlify Functions) :** `--no-build` upload uniquement le `--dir` et **ne bundle PAS les functions**. Si on déploie le hub avec `--no-build` seul, les functions sous `netlify/functions/` ne partent pas → SPA fallback `/* → /index.html` capture les calls vers `/.netlify/functions/*` → erreur "Unexpected token '<', is not valid JSON" côté frontend (HTML au lieu de JSON).

Pour le hub, **toujours** ajouter `--functions "$PWD/netlify/functions"` (chemin absolu) :
```
cd apps/hub-v2 && netlify deploy --prod --no-build --dir "$PWD/dist" --functions "$PWD/netlify/functions" --site=5d04dcdd-6374-4e8b-a0f4-fcef64a707f3
```
Pour explore-web (pas de Netlify Functions), `--no-build` seul suffit. Apprentissage 2026-04-22.

## Limitations Web Push selon navigateur / mode (PWA RdC)

Tableau des comportements observés en testant le système push V1 RdC. À se rappeler avant de redire à un user que "ça marche" ou de re-débugger.

| Plateforme / mode | Activation | Push reçu | Click ouvre PWA standalone |
|---|---|---|---|
| **Chrome Android — PWA installée via "Installer l'application"** | ✅ | ✅ | ✅ |
| **Chrome Android — onglet navigateur** | ✅ | ✅ | ❌ ouvre Chrome navigateur |
| **Brave Android — "Ajouter à l'écran d'accueil"** | ✅ | ✅ | ❌ ouvre Brave (raccourci ≠ PWA) |
| **Chrome desktop incognito** | modale RdC s'affiche, **clic "Activer" ne fait rien** (Chrome bloque le 2e prompt natif en incognito) | n/a | n/a |
| **Chrome desktop normal** | ✅ | ✅ | ✅ si PWA installée |
| **iOS Safari hors standalone** | impossible (Web Push iOS = mode standalone obligatoire) | non | non |
| **iOS Safari mode standalone (PWA installée)** | non testé V1 | théorique ✅ | théorique ✅ |

**Pièges à mémoriser :**

- **Brave "Ajouter à l'écran d'accueil"** crée un raccourci, pas une vraie PWA. Pour avoir le mode standalone, il faut Chrome Android stock + menu "Installer l'application".
- **Chrome incognito** désactive silencieusement le prompt natif notification. La sub n'est jamais créée. Inutile de tester l'activation en incognito — uniquement la modale RdC visuelle.
- **`Notification.permission`** est OS-level, pas localStorage. "Clear data" PWA ne le reset pas. Pour reset complet, il faut Chrome → Site Settings → Reset & clear sur l'origin.
- **`syncSubscription`** au boot re-créera silencieusement une sub si `permission === 'granted'` + pas de sub locale. Sauf si flag `localStorage.push_user_disabled` set (timestamp 30j cooldown).
- **URLs de notif** doivent matcher le `start_url` du manifest (`/carte` pour RdC) sinon Android ouvre le navigateur au lieu de la PWA. Le SW custom normalise toute URL non-`/carte` automatiquement.

**Wording user-facing à éviter :** ne jamais dire "ça marche partout" — la fragmentation navigateur/OS est réelle. Préférer : "ça marche sur Chrome Android avec PWA installée et iPhone Safari standalone, et c'est notre cible principale".

## reference_email_resend_infra

Pour emailer des users de l'app Runes de Chêne :

- **Resend est câblé.** Clés en base dans `public.app_settings` : `resend_api_key`, `email_from` (= `Runes de Chêne <communaute@mail.runesdechene.com>`, domaine `mail.runesdechene.com` vérifié), `email_trigger_secret`. NE PAS hardcoder ces secrets dans un fichier versionné.
- **Edge function `supabase/functions/send-email`** : déclenchée par trigger SQL `email_on_notification` (after INSERT on `notifications`). **Verrouillée à 2 types** : `contribution_approved`, `crowns_awarded`, templates HTML en dur. Lit l'email sur **`users.email_address`** (pas `auth.users`). → ne sert PAS pour un mail ad hoc tel quel.
- **Pour un blast one-shot** (ex : récompense Coupe), écrire un petit script `.mjs` qui POST sur `https://api.resend.com/emails`, clé + from lus depuis l'env (jamais en dur). Charte HTML : bannière `app.runesdechene.com/email-banner.jpg` + logo `email-logo.png`, fond parchemin `#f7f1e3`/`#e1d1b2`, serif Georgia, doré `#8a6d3b`. Modèle déjà rendu dans `send-email/index.ts` (`renderCrownsAwarded`).
- L'email canonique d'un user = **`users.email_address`** (et `users.first_name` souvent NULL → fallback `display_name`, cf. [[reference_users_first_name_vs_display_name]]).

Première utilisation réelle : 23/06/2026 — récompense Coupe des Héritages aux 15 meilleurs Pèlerins des Brumes (faction-celtique), codes promo Shopify `COUPEPRINTEMPSHEROS` (−20 %, top 11) et `COUPEPRINTEMPS` (−10 %, >10 pts). Lié à [[project_maj_1_0_refonte_identite]].

## reference_envoi_email_resend_send_email

**L'app envoie les emails via Resend**, à travers l'Edge Function **`supabase/functions/send-email/index.ts`**.

- **Service** : Resend (`POST https://api.resend.com/emails`, body `{from, to, subject, html}`).
- **Config en DB** (`app_settings`) : `resend_api_key`, `email_from`, `email_trigger_secret`. La fonction les lit elle-même (rien en dur). Resend est en **mode production** (envoie à n'importe quelle adresse).
- **Sécurité** : la fonction exige le header `X-Email-Secret` = `email_trigger_secret`.
- **Déclenchement normal** : trigger SQL `email_on_notification` (AFTER INSERT ON `notifications`) → `pg_net.http_post` vers l'edge function. Donc INSÉRER une notification du bon type ⇒ email part.
- ⚠️ **TEMPLATE-LOCKED** : la fonction ne gère QUE deux types — `contribution_approved` et `crowns_awarded` — et **rend un HTML fixe** (templates parchemin codés dans le fichier). Tout autre `type` ⇒ `ok()` sans rien envoyer. **Elle ne sait PAS envoyer un sujet/HTML arbitraire.**

**Donc pour envoyer un email CUSTOM (marketing, fin de Coupe, etc.) :**
1. Ajouter un nouveau `type` + une fonction `renderXxx()` (HTML) dans `send-email/index.ts`.
2. Redéployer l'edge function (`pnpm dlx supabase functions deploy send-email` ou via MCP `deploy_edge_function`).
3. Le déclencher (insert notification de ce type, ou appel direct avec le `X-Email-Secret`).

**Gabarit HTML RdC** (réutiliser le style des templates existants) : table parchemin `#f7f1e3`, bannière `https://app.runesdechene.com/email-banner.jpg`, logo `https://app.runesdechene.com/email-logo.png`, titre serif, bouton doré `#8a6d3b`. Voir `renderCrownsAwarded` comme base.

**Règle d'envoi** : voir [[feedback_never_send_without_explicit_go]] — jamais d'envoi sans GO explicite isolé. Liens promo Shopify : `https://runesdechene.com/discount/CODE` applique le code automatiquement.

## L'edge function `send-push` se déploie toujours avec `--no-verify-jwt`

**Le piège** (08/10/2026) : le déclencheur `push_on_notification` appelle `send-push` avec le seul
en-tête `X-Push-Secret`, sans jeton. Un `supabase functions deploy send-push` sans l'option
réactive la vérification du jeton : la passerelle refuse alors tous les appels, et plus aucun push ne
part, sans erreur visible nulle part. Deux minutes ainsi le 08/10, rattrapées par un redéploiement.

**How to apply :** `npx supabase functions deploy send-push --use-api --no-verify-jwt` (`--use-api` :
sans Docker ; `--linked` n'existe pas pour cette commande). Vérifier ensuite
`curl -s -X POST <SUPABASE_URL>/functions/v1/send-push -d '{}'` → `unauthorized` (le refus de la
fonction elle-même, faute de secret) ; un JSON « Missing authorization header » veut dire que la
passerelle bloque encore.

**Vaut pour toute fonction protégée par un secret d'en-tête**, et le bloc
`[functions.<nom>] verify_jwt = false` de `config.toml` est ce qui verrouille le bon comportement.
**Le statut ne discrimine jamais** (payé le 18/10/2026) : la passerelle réarmée et la fonction qui
refuse le secret répondent toutes deux 401. Seul le corps tranche — la fonction rend son propre
refus, la passerelle dit « Missing authorization header ». Et un client qui ne lit que le statut
accuse le mauvais coupable : s'il affiche « secret refusé » sur tout 401, un déploiement sans
l'option envoie chercher du côté du secret.

## La reconstruction nocturne de seo-pages échoue en silence — la regarder

**Le piège** (payé de mi-septembre au 11/10/2026) : `.github/workflows/seo-nightly.yml` a échoué
toutes les nuits sans que personne ne le voie. Fiches `/lieu/*` et sitemap figés : les lieux
ajoutés n'avaient pas de page, `/bienvenue` n'entrait pas au sitemap. Deux causes successives :
`pnpm/action-setup` recevait `version: 9` face au `packageManager` pnpm@10 (il refuse de
choisir) ; puis une requête PostgREST devenue ambiguë (voir `supabase.md`).

**How to apply :** après tout changement de pnpm, de Node, ou d'une table que seo-pages lit,
`gh run list --workflow seo-nightly.yml --limit 3`, et relancer à la main
(`gh workflow run seo-nightly.yml`) pour voir passer. Ne jamais répéter la version de pnpm
dans un workflow : `packageManager` fait foi.

## `pnpm install` depuis un chemin à la mauvaise casse : React en double, les tests tombent (15/10/2026)

L'onglet peut s'ouvrir sur `desktop\devs\app (runes de chêne)` en minuscules. Windows accepte ce
chemin, mais pnpm écrit les liens de `node_modules` avec cette casse. Vite et Vitest voient alors
deux React : dans le Hub, 241 tests échouent sur « Unable to find an element », alors que le build
et le lint passent.

**How to apply :** toujours lancer `pnpm install` depuis la racine du dépôt, ouverte avec la casse exacte du disque.
Pour vérifier : `(Get-Item apps\hub-v2\node_modules\react).Target` doit montrer cette casse. Sinon,
relancer `pnpm install --frozen-lockfile --force` depuis ce chemin.

## Une fonction Netlify du Hub qui importe un paquet du dépôt ne démarre pas

**Le piège** (23/10/2026, Missives) : `missives-envoyer` importait `@runes/missives` (React Email). Le déploiement
échouait sur « Failed to wait for function to become active 500 ». Dans le zip : `node_modules/@runes/missives`,
puis `node_modules/react`, de simples liens pnpm de quelques octets — le code n'était pas dedans.

**How to apply :** une fonction qui a besoin d'un paquet du dépôt ou d'un paquet installé depuis GitHub (Écho,
`@runesdechene/echo`, depuis le 13/12/2026), ou de ses dépendances, se met dans `apps/hub-v2/netlify/missives/`,
s'ajoute à la liste de `build:fonctions`, et `pnpm build` l'empaquette en un `.mjs` complet dans `netlify/functions`
(le `.mjs` va dans le `.gitignore`). Vérifier avant de déployer : `netlify functions:build --src netlify/functions
--functions <dossier>` puis lister le zip : aucun `node_modules/` dedans.

## Une fonction Netlify qui écrit des milliers de lignes écrit par lots, jamais ligne par ligne

Payé le 23/10/2026 : `shopify-sync` faisait un PATCH par fiche ; à 3 000 fiches elle dépassait ses 60 s,
Netlify la coupait sans réponse, l'écran n'affichait rien et la moitié des accords manquait. Une écriture
de masse passe par une RPC qui prend un tableau jsonb (`jsonb_to_recordset`, ex. `synchro_lier_clients`,
mig 553), par lots de 1 000.

## Un site Netlify récent affiche « Powered by Netlify » par-dessus la page

**Le piège** (payé du 14/10 au 11/11/2026, Hub V2) : un site créé sur l'offre gratuite naît avec
`built_with_badge_enabled: true`. Netlify injecte alors `/.netlify/scripts/hud?variant=public`, un
bandeau en bas à droite qui cachait les boutons de `/soumettre-contenu`, domaine personnalisé ou non.
L'appli (site plus ancien) l'avait à `false`.

**How to apply :** à la création d'un site, `netlify api updateSite --data
'{"site_id":"<ID>","body":{"built_with_badge_enabled":false}}'`, puis vérifier :
`curl -s https://<domaine>/ | grep -c 'netlify/scripts/hud'` doit répondre 0.

## L'envoi des Missives ne se prouve pas avec « M'envoyer un essai »

**Le piège** (26/11/2026, premier vrai envoi) : l'essai part avec la session de l'admin. Le vrai envoi passe
par pg_cron → `missives-envoyer`, gardé par un secret partagé (Vault `missives_secret` = Netlify
`MISSIVES_SECRET`, contexte production). Les deux ne s'accordaient pas : 401 à chaque réveil, rien ne partait,
et le Hub affichait « Programmée ». Netlify masque sa valeur : on ne peut pas comparer, seulement essayer.

**How to apply :** regarder les réveils (`net._http_response`, code et corps). Pour éprouver le passage sans
rien envoyer : vérifier qu'aucune Missive n'est `programmee`/`en_cours` et qu'aucune suite n'est due, puis
`net.http_post` vers `missives_envoi_url` avec le secret lu dans Vault, comme `_reveiller_missives` →
`200 {"envoyes":0}`. Changer le secret : le poser aux deux endroits, puis redéployer le Hub.
