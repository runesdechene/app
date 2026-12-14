Les fonctions Netlify du Hub : celles de l'ancien Hub, déménagées. Code serveur repris tel quel,
sauf les trous de sécurité refermés dans les copies (plan 4, R2). Hors du lint et du `tsc` du Hub.
`../securite.test.ts` (hors de ce dossier, qui est déployé) teste les garde-fous (`fetch` simulé). En local elles ne tournent pas : tester
en ligne. L'appel côté client passe par `appelerFonction` (`src/shared/lib/fonctions.ts`),
sauf `flyer-create-account`, appelée sans session par `/flyercadeau` (`src/public/cadeau/api.ts`).

| Fonction | Rôle · qui l'appelle | Garde |
| --- | --- | --- |
| `shopify-proxy` | relais de l'API Shopify Admin (`?endpoint=`), boutique fixe · écrans Boutique et Photos | admin |
| `shopify-sync` | liaison comptes ↔ clients Shopify, boutique fixe · écran Synchro Shopify | admin |
| `shopify-sync-tags` | met à jour les étiquettes d'un client Shopify · écran Comptes | admin |
| `shopify-batch-tags` | idem par lots de 25 (GraphQL) · écran Synchro Shopify | admin |
| `shopify-article` | article de blog Shopify · écran Fiches | admin |
| `shopify-health-check` | santé du jeton et des portées Shopify · écran Santé | admin |
| `stand-create-account` | compte du stand · écran Associer un Fragment | admin |
| `shopify-callback` | échange le code OAuth contre un jeton (affiché, à copier à la main), boutique fixe · redirection Shopify | publique (sans code : 400) |
| `shopify-order-webhook` | webhook `orders/paid` : profil et Fragments · Shopify | signature HMAC obligatoire |
| `shopify-client-webhook` | webhooks `customers/create`, `customers/update` et `customers_email_marketing_consent/update` (le seul qui porte l'accord depuis l'API 2025-01) : l'accord aux nouvelles suit Shopify (le plus récent gagne, `lib/accord.ts`), fiche créée pour un inscrit inconnu · Shopify | signature HMAC obligatoire |
| `missives-envoyer` | envoie les Missives programmées, un lot de 250 par réveil, par Resend (Écho) ; lien de désabonnement signé (Écho) · `pg_cron` toutes les 5 min (`_reveiller_missives`, mig 541) | en-tête `X-Missives-Secret` = `MISSIVES_SECRET` |
| `missives-essai` | « M'envoyer un essai » : la Missive enregistrée part tout de suite à l'admin connecté, objet « [Essai] … » · écran Écrire | admin (Écho, `_is_admin()`) |
| `questionnaire` | « Dis-nous qui tu es » (/qui-es-tu) : lire, répondre, demander son lien par e-mail · page publique | lien signé, usage « questionnaire » (Écho) |
| `missives-desabonnement` | retire l'accord aux nouvelles (fiche puis Shopify) · page `/desabonnement` et le désabonnement en un clic des boîtes de réception (RFC 8058) | publique : jeton signé (Écho), sinon 400 sans rien écrire |
| `echo-repondre` | « Répondre » dans Écho : la réponse part à la personne, dans son fil · écran Réponses | admin (`_is_admin()`) |
| `resend-webhook` | ouvertures, clics, rebonds et plaintes des Missives (`missive_envois`) ; un rebond ou une plainte retire l'accord · Resend | signature Svix, `RESEND_WEBHOOK_SECRET` |
| `flyer-create-account` | un e-mail contre le code promo `FLYER_PROMO_CODE` : client Shopify (boutique fixe) et compte de l'appli · page `/flyercadeau` | publique : 15 demandes par heure et par IP (`flyer_signup_log`), sinon 429 ; aucune erreur ne renvoie l'e-mail ni le texte de Shopify ou de Supabase |
| `anniversaires` | chaque matin (6 h UTC) : un code Shopify unique par anniversaire du jour (15 % sur la commande, un usage, 30 jours), noté (`codes_anniversaire`) puis la personne entre dans la suite « Anniversaire » d'Écho, qui pose le code (« {Code Anniversaire} ») · planifiée | planifiée par Netlify, pas d'URL publique |
| `metriques` | CA et nombre de commandes payées de la boutique sur `?debut=&fin=` (AAAA-MM-JJ), lecture seule · tableau de bord Obsidian (plugin Accueil, connecteur « Requête JSON ») | en-tête `Authorization: Bearer` = `METRIQUES_JETON` (Netlify seulement) ; sans cette variable, tout est refusé |

Variables d'environnement lues (sans aucune valeur ici) : `VITE_SUPABASE_URL`,
`SUPABASE_SERVICE_ROLE_KEY`, `SHOPIFY_ACCESS_TOKEN`, `SHOPIFY_WEBHOOK_SECRET`, `SHOPIFY_CLIENT_ID`,
`SHOPIFY_CLIENT_SECRET`, `SHOPIFY_SHOP`, `FLYER_PROMO_CODE`, `RESEND_API_KEY`, `RESEND_WEBHOOK_SECRET`, `MISSIVES_SECRET` (le même que le secret `missives_secret` de Supabase Vault, jamais dans `app_settings`, lisible sans compte), `MISSIVES_JETON_SECRET` (la clé des liens de désabonnement, dans Netlify seulement), `METRIQUES_JETON` (la clé du tableau de bord Obsidian, dans Netlify seulement) (`flyer-create-account`, qui lit aussi
`VITE_SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` et `SHOPIFY_ACCESS_TOKEN`).

`missives-envoyer`, `missives-essai`, `missives-desabonnement`, `resend-webhook` et `echo-repondre` sont celles d'Écho (`@runesdechene/echo/serveur`), branchées sur le Hub par `../echo-brancher.ts` (le réglage de Runes de Chêne, le retrait de l'accord sur la fiche puis chez Shopify) ; `questionnaire` emprunte à Écho ses jetons et son envoi. Leurs sources vivent dans `../missives/` : l'empaqueteur de Netlify, devant les liens de pnpm, mettait dans le zip des raccourcis vers React au lieu du code, et la fonction ne démarrait pas (« Failed to wait for function to become active », 23/10). `pnpm build` les empaquette donc en un seul fichier complet ici (`build:fonctions`, esbuild) ; ces `.mjs` sont générés, jamais versionnés.

`lib/` n'est pas une fonction : les aides partagées (`accord.ts`, `admin.ts`, `rest.ts`, signature Shopify dans `shopify.ts`). `../echo-brancher.ts` non plus.

Le webhook `orders/paid` de Shopify pointe vers `hub.runesdechene.com` : il suit le domaine, passé au Hub V2 le 16/10.
`shopify-create-customer` ne déménage pas (spec §3) ; `flyer-create-account` a déménagé au plan 5, avec `/flyercadeau`.
