# Écho — installer le module sur un projet

> Écho est le module e-mail : lettres, réponses, messages automatiques, listes. Écrit d'abord dans le Hub de
> Runes de Chêne (01/12/2026), il se range ensuite dans son propre dépôt GitHub. **Ce fichier dit ce qui est vrai
> aujourd'hui** : le module n'est pas encore extrait, il s'appuie sur le code des Missives du Hub. Quand il aura
> son dépôt, ce fichier devient la base du skill d'installation — qui s'écrit pendant une vraie installation, pas avant.

## Ce qu'Écho est

- `src/features/echo/` : le cadre (menu, pages), l'aperçu, les réponses, les messages automatiques (les parcours :
  les suites Bienvenue, Bienvenue du stand, Après le premier achat, et la première réponse), le choix du modèle et du thème. Style à lui : `tokens.css` (sobre, un accent bleu, clair et sombre).
- `@runes/missives` (`packages/missives`) : le moteur de lettres — modèles, briques, thèmes (`PALETTES`), rendu.
- Les écrans des Missives (`features/missives`) : l’éditeur, la liste des lettres, les listes. Écho les
  accueille tels quels ; `tokens.css` redéfinit les jetons du Hub pour qu'ils prennent son apparence.
- Le serveur (`netlify/functions`) : l'envoi par lots (`missives-envoyer`), l'essai, le désabonnement, le webhook de
  Resend (`resend-webhook` : envois, rebonds, plaintes **et réponses reçues**, `lib/echo-recevoir.ts`).
- La base (`supabase/migrations`) : les Missives (539 à 599) et Écho (601 et 602 : `echo_reponses`, `echo_messages`) ; les suites sont celles des migrations 548 à 552.

## Ce qui change d'un projet à l'autre (le skin)

| Quoi | Où |
|---|---|
| Le nom du projet dans le menu | `components/CoquilleEcho.tsx` |
| Les modèles proposés et leurs noms | `lib/modeles.ts` |
| Les thèmes (couleurs des lettres) | `PALETTES` dans `packages/missives/src/couleurs.ts` — partir de `lib/skins.ts` (papier, lin, encre, ardoise), tous lisibles |
| Les textes d'exemple de chaque modèle | `packages/missives/src/exemples.ts` |
| L'expéditeur, l'adresse de réponse, le site | `netlify/functions/lib/adresses.ts` |
| Le domaine d'envoi qui reçoit les réponses | `DOMAINE` dans `lib/echo-recevoir.ts` et `resend-webhook.ts` |
| Le message de première réponse | `echo_messages` (modifiable dans Écho, éteint à la création) |

## Mettre en route

1. **Base** : appliquer les migrations des Missives puis `601_echo_reponses.sql`
   (`pnpm dlx supabase db push --linked --yes`), puis `pnpm --filter hub-v2 gen:types`.
2. **Resend** : une clé d'API (`RESEND_API_KEY`), le domaine d'envoi vérifié, le webhook (`RESEND_WEBHOOK_SECRET`)
   abonné aux événements `email.sent`, `email.bounced`, `email.complained` **et `email.received`** (réception activée
   sur le domaine). Sans `email.received`, l'écran Réponses reste vide.
3. **Secrets Netlify** : `RESEND_API_KEY`, `RESEND_WEBHOOK_SECRET`, `MISSIVES_JETON_SECRET`, `SUPABASE_SERVICE_ROLE_KEY`,
   `VITE_SUPABASE_URL` ; `SHOPIFY_ACCESS_TOKEN` seulement si le projet a une boutique Shopify.
4. **Désabonnement** : chaque lettre porte le lien et l'en-tête `List-Unsubscribe` (clic et `mailto:`). Le `mailto:`
   arrive comme une réponse d'objet « desabonnement » : Écho retire l'accord tout seul.
5. **Vérifier** : s'envoyer un essai, y répondre, voir la réponse arriver dans Réponses ; puis écrire à un seul ami
   avant la liste entière.

## Règles à garder

- **Rien ne part tout seul sans être allumé.** Le message de première réponse naît éteint ; l'allumer demande une
  confirmation écrite ; il part une fois par personne, jamais à une absence ou un robot, jamais à un désabonné.
- **Un lot s'arrête à 3 % de rebonds ou à la première plainte** : Uriel décide de la reprise, jamais l'automate.
- **Une lettre sans « Nouveau… » ni deux-points dans l'objet, sans prix, avec un seul lien** arrive mieux (essais du
  01/12/2026 : Principale sur Proton ; Gmail classe en Promotions quoi qu'on fasse).
- Écho n'importe pas d'autre zone du Hub : ses pages lisent la base par leurs propres fonctions (`api/`).
