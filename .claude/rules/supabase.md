---
paths:
  - "supabase/**"
  - "**/*.sql"
---

# Base de données — Supabase, RLS, RPC, migrations

> Pièges payés une session de débogage chacun. Ne jamais improviser sur cette couche.
> Regroupé le 25/09/2026 depuis la mémoire locale de Claude, pour que ce savoir
> voyage avec le dépôt au lieu de rester sur une seule machine.

## ALTER PUBLICATION ne supporte pas IF EXISTS

`ALTER PUBLICATION nom DROP TABLE IF EXISTS public.foo;` → **erreur de syntaxe Postgres**.

**Why:** Postgres ne supporte pas `IF EXISTS` sur les commandes `ALTER PUBLICATION ... DROP TABLE`. Découvert le 5 mai 2026 lors du push de la mig `072_drop_micro_social_notes.sql` qui voulait retirer `users` de `supabase_realtime` avant de DROP COLUMN. Le push a échoué avec `syntax error at or near "EXISTS"`.

**How to apply:** Quand on doit retirer une table d'une publication realtime de manière idempotente, utiliser un DO block avec check explicite :

```sql
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM pg_publication_tables
     WHERE pubname = 'supabase_realtime'
       AND schemaname = 'public'
       AND tablename = 'foo'
  ) THEN
    ALTER PUBLICATION supabase_realtime DROP TABLE public.foo;
  END IF;
END $$;
```

Pareil pour `ALTER PUBLICATION ... ADD TABLE IF NOT EXISTS` (n'existe pas non plus) — wrap dans un DO block similaire si idempotence requise.

## Appliquer les migrations SQL moi-même, sans demander

Quand j'écris une nouvelle migration dans `supabase/migrations/`, je l'applique moi-même via `pnpm dlx supabase db push` depuis le repo. Pas besoin de demander à Uriel de la lancer.

**Why:** Uriel m'a dit (30 avril 2026) après que je lui ai passé la main pour appliquer la migration 013_user_place_influence_v05.sql. Il préfère que je gère le cycle complet (écriture + application + commit + push), il garde la validation pour le contenu de la migration en amont, pas pour la commande d'application.

**How to apply:**

1. Le repo doit être déjà identifié (voir `reference_machines.md`). Le dépôt vit dans `Desktop/Devs/Runes de Chêne/App - Runes de Chêne/`.
2. Commande qui marche : `cd "<repo>" && pnpm dlx supabase db push`
   - `npx supabase db push` peut échouer avec `ERR_INVALID_URL` (cache npm corrompu sur FONDATION fin avril 2026) — préférer `pnpm dlx`.
   - `supabase` n'est pas installé globalement ni en deps locales — `pnpm dlx` télécharge à la volée (cohérent avec CLAUDE.md monorepo "npx seulement pour supabase", interprété comme "via dlx/npx, pas en dep locale").
3. Lire les NOTICEs en sortie pour repérer les surprises (signatures qui n'existent pas, etc.) — ne pas paniquer pour les "skipping", c'est normal en idempotence.

**Garde-fou** : pour les opérations destructives (DROP TABLE, DELETE en masse, etc.), garder la règle de [feedback_verify_before_drop.md](feedback_verify_before_drop.md) — vérifier en amont avec Uriel avant le push. Cette préférence couvre le flux normal (CREATE/ALTER/INSERT/UPDATE/CREATE OR REPLACE FUNCTION), pas les DROPs risqués.

## Audit code mort RPC — tester les edge cases, pas juste les colonnes/tables

Quand Uriel demande un cleanup ou un audit du code mort, ne PAS se contenter de lister les colonnes/tables encore référencées. Il faut **tester chaque RPC sur les chemins d'exécution possibles**, surtout les edge cases : user sans avatar, sans faction, sans points, etc.

**Why** : audit du 15 avril 2026 a affirmé "plus de code mort" alors que `get_my_informations` contenait encore une branche `ELSIF v_user.profile_image_id IS NOT NULL` pointant vers une colonne supprimée. Le piège : la branche est dans un `ELSIF avatar_url IS NULL`, donc invisible pour 95% des users (ceux avec photo de profil). Bug détecté 2 semaines plus tard parce qu'un user sans avatar (Angelofsoul) voyait 0 gloire au lieu de 168 — la RPC plantait silencieusement et le store côté client n'était pas hydraté. ~25 users impactés en prod.

**How to apply** :
- Avant de dire "c'est propre" : pour chaque RPC modifiée, écrire un curl de test avec `service_role` qui couvre les branches conditionnelles (avec/sans avatar, avec/sans faction, etc.)
- Si une RPC fait `IF / ELSIF / ELSE`, tester chaque branche au moins une fois avec un user réel qui satisfait la condition
- Documenter dans le rapport d'audit les cas testés, pas juste "les RPCs sont propres"
- En particulier : toute RPC qui retourne `{error: ...}` au lieu de planter franchement masque la cause (le client voit `data` non-null avec une shape inattendue) → suspect prioritaire à tester

## Ne jamais improviser une RPC — toujours lire l'ancienne version

Ne JAMAIS réécrire une RPC en improvisant la structure du retour ou les colonnes utilisées.

**Why:** Le 29 mars 2026, j'ai réécrit `get_place_by_id` en inventant des colonnes (`v_place.description`, `v_place.score`, `unnest(v_place.images)`) qui n'existaient pas. Ça a causé 3 erreurs en cascade et Uriel était frustré à juste titre. La table `places` utilise `text` pas `description`, `images` est du JSONB pas un array, etc.

**How to apply:**
1. TOUJOURS lire la dernière version de la RPC dans les migrations (trouver la plus récente avec Grep)
2. **COPIER-COLLER la fonction entière, puis modifier uniquement la partie concernée.** Ne JAMAIS réécrire from scratch, même si on "comprend" la logique. Le problème n'est pas de ne pas lire — c'est de reconstruire au lieu de copier. Quand on reconstruit, on oublie les champs qui n'ont rien à voir avec le fix en cours (ex: `unlocks` oublié 3 fois dans `get_user_titles`).
3. Ne modifier QUE la partie concernée par le changement demandé
4. Vérifier les noms de colonnes contre la structure réelle de la table
5. Ne jamais deviner un nom de colonne — le vérifier

## WORKFLOW OBLIGATOIRE — vérifier le schéma DB AVANT toute mig SQL qui référence une colonne ou une jointure

## La règle dure

**AVANT** d'écrire toute migration SQL qui :
- référence une colonne (`f.tag_id`, `t.pattern_url`, etc.)
- fait une jointure entre tables (`JOIN tags ON t.id = f.tag_id`)
- modifie une RPC existante en touchant son schéma

**EXÉCUTER SYSTÉMATIQUEMENT ces 2 étapes** :

### Étape 1 — Lister les colonnes des tables impliquées

```bash
pnpm dlx supabase db query --linked "
  SELECT table_name, column_name, data_type
  FROM information_schema.columns
  WHERE table_name IN ('factions', 'tags', '<autres>')
  ORDER BY table_name, ordinal_position;
"
```

OU lire directement `<repo>/graphify-out/graph.json` (section SQL schema).

### Étape 2 — Confirmer la jointure cible

Pour chaque `JOIN x ON y.col = z.col` que je m'apprête à écrire, vérifier que :
- `y.col` existe dans la table y
- `z.col` existe dans la table z
- Les types matchent

Si le moindre doute → query, ne pas deviner.

## Pourquoi c'est non-négociable

**Récidive #5 cette semaine** (8 mai 2026, mig 133). Symptôme : invest_crowns plante silencieusement à chaque bascule, aucune Couronne créditée, aucun lieu basculé en prod. Bug remonté par Uriel : "ma dernière Couronne ne veut pas se mettre". Diagnostic à froid : `factions.tag_id` n'existe pas, la table `factions` a directement `color` et `pattern`. J'avais supposé une jointure normalisée par déduction logique. Faux.

L'historique :
- Le **CLAUDE.md du repo** Check 4 dit explicitement : *"Pour toute opération DB : lire docs/db/gotchas.md. Ne JAMAIS deviner un nom de colonne. Le graph indexé contient l'inventaire courant."*
- La mémoire `feedback_never_improvise_rpcs.md` (réf MEMORY.md) dit : *"NE JAMAIS improviser une RPC, toujours lire l'ancienne version."*
- Aujourd'hui je n'ai même pas lu la version courante de invest_crowns avant la mig 133 ; j'ai écrit le SELECT couleur de tête.

Le coût : prod cassée, Uriel bloqué, hotfix à chaud (mig 138), confiance entamée.

## Antidote : check Graphify obligatoire

Avant chaque mig, ajouter dans la mig elle-même un commentaire `-- SCHEMA CHECKED:` qui liste les colonnes vérifiées. Ça force à le faire. Exemple :

```sql
-- 138_fix_invest_crowns_factions_columns.sql
-- SCHEMA CHECKED (2026-05-08) :
--   factions.color       : TEXT — confirmed via information_schema
--   factions.pattern     : TEXT — confirmed
--   factions.tag_id      : ❌ N'EXISTE PAS (était la source du bug 133)
--   tags.color           : TEXT — confirmed
--   tags.pattern_url     : ❌ N'EXISTE PAS
```

Si je n'ai pas posé cette ligne `SCHEMA CHECKED`, je n'ai pas le droit d'écrire la mig.

## Trace

- 8 mai 2026 — récidive #5. Hotfix mig 138 (`factions.color`, `factions.pattern`). Cette règle.
- Précédentes : `feedback_never_improvise_rpcs.md` (mai), `feedback_redef_rpc_copy_paste_baseline.md` (5/05).

## Ne pas coupler les sous-systèmes via PERFORM dans les RPCs SQL

Quand une RPC `A` (ex : `validate_emoji_throw`) appelle `PERFORM B(...)` (ex : `increment_quest_progress`) en SQL, toute exception de B remonte et fait échouer A. Conséquence concrète : le 2026-05-02, un bug d'ambiguïté `reward_xp` dans `increment_quest_progress` (mig 056) a rendu **100 % des clics emoji impossibles** (mig 060), alors que les emojis n'ont structurellement rien à voir avec le tracking de quêtes.

**Why:** chaque PERFORM côté serveur est un point de couplage caché qui survit aux refactors et aux hotfixes (la mig 058 a drop les triggers de quêtes mais a oublié de défaire les PERFORM dans validate_emoji_throw / react_to_note). On accumule de la dette invisible.

**How to apply:** côté serveur, les RPCs métier doivent rester monothématiques. Le tracking transverse (quêtes, analytics, achievements) se déclenche **côté client** après un succès, pas via PERFORM SQL. Si un side-effect SQL est strictement nécessaire (cohérence transactionnelle), envelopper dans un BEGIN/EXCEPTION WHEN OTHERS qui log et continue — jamais laisser une fonction tierce faire échouer le geste de l'utilisateur.

**À reprendre dans les 3 jours de cleanup post-V0.7.1** : auditer toutes les RPCs micro-social et quêtes pour découpler les PERFORM transverses.

## Pour redéfinir une RPC SQL, copier-coller la baseline ENTIÈRE

**Quand je dois redéfinir une RPC SQL existante (CREATE OR REPLACE FUNCTION), je dois COPIER-COLLER la version courante ENTIÈRE depuis la migration source, puis retirer JUSTE les parties à virer. Jamais réécrire de mémoire.**

**Why:** Le 5 mai 2026 (sprint Purification, batch B7), j'ai redéfini `get_place_by_id` dans la mig 074 sans copier-coller la baseline complète. Résultat : version grossièrement incomplète qui :
- Manquait des champs critiques (metrics, lastExplorers, type, beginAt/endAt/eraId/eraName/yearExact)
- Utilisait des noms de tables/colonnes différents (`image_media.place_id` au lieu de `reviews.place_id`)
- Renommait des champs (author.firstName au lieu de lastName)

→ Erreur prod immédiate : "column place_id does not exist", impossible d'accéder aux lieux. Hotfix urgent (mig 076) nécessaire.

**How to apply:**
1. Identifier la version COURANTE de la RPC (dernière `CREATE OR REPLACE FUNCTION` dans les migs).
2. **Read** intégralement cette version (du `CREATE` au `$$;` final).
3. La copier-coller telle quelle dans la nouvelle migration.
4. Retirer SEULEMENT les lignes à virer (refs aux colonnes droppées, blocs morts, etc.).
5. Vérifier que la SIGNATURE de retour reste compatible avec le frontend (PlaceDetail dans usePlace, etc. — relire le type TS si on touche au JSON build).
6. Tester dès que possible (`pnpm dlx supabase db push` puis essayer l'écran qui appelle la RPC).

Cette règle vaut aussi pour les RPCs qu'on modifie à plusieurs reprises dans un même sprint (ex: handle_new_user en B6 puis B7) — toujours partir de la dernière version, pas refaire de zéro.

## Vérifier manuellement avant DROP en prod (pas seulement rapport agent)

Ne jamais supprimer un artefact SQL (RPC, table, colonne, policy) en production sur la seule base d'un rapport d'agent d'investigation. Toujours re-vérifier manuellement chaque cible avant le DROP, avec plusieurs patterns de grep (guillemets simples, doubles, template literals, Promise.all, destructuring).

**Why:** Le 15 avril 2026, un agent Explore a marqué `get_place_detail_v05` comme morte (grep 0 résultat). J'ai commit migration 083+084 qui l'a droppée en prod. Résultat : plus aucun lieu n'affichait de récit/carnet/explorers/rating. L'appel était bien présent ligne `PlacePanel.tsx:433` dans un `Promise.all`, mais le grep de l'agent n'a pas matché cette syntaxe. Il a fallu restaurer via migration 085 en urgence.

**How to apply:** Avant tout DROP en prod d'un artefact SQL, pour chaque cible :
1. Grep avec `rpc('X'`, `rpc("X"`, et juste le nom `X` seul dans `apps/` et `packages/`
2. Lire les premières lignes de chaque hit pour confirmer contexte (pas dans un commentaire, pas dans un test archivé)
3. Vérifier aussi les appels internes SQL (autres fonctions qui pourraient appeler celle qu'on drop)
4. Si doute → NE PAS drop, demander à Uriel
5. Préférer un IF EXISTS idempotent qui peut être re-run sans casser

## Toujours signaler les buckets Supabase à créer

Toujours signaler à Uriel quand un nouveau bucket Supabase Storage doit être créé manuellement dans le dashboard.

**Why:** Les buckets ne peuvent pas être créés via migration SQL. Si le code référence un bucket qui n'existe pas, ça casse silencieusement. Uriel préfère être prévenu explicitement.

**How to apply:** À chaque fois qu'on écrit du code avec `.from('nouveau-bucket')`, dire à Uriel : "Crée le bucket `nouveau-bucket` (public/privé) dans le dashboard Supabase."

## Ne jamais oublier unlocks dans get_user_titles

Quand je réécris `get_user_titles`, TOUJOURS inclure `'unlocks', t.unlocks` dans les json_build_object — pour les titres généraux ET les titres faction.

**Why:** J'ai oublié ce champ 3 fois (migrations 182, 191, et probablement d'autres à venir). À chaque fois, le bouton "ajouter un lieu" se retrouve grisé pour tous les joueurs, même ceux qui ont le titre Explorateur. Le frontend fait `t.unlocks?.includes('add_place')` — sans le champ, ça retourne toujours `undefined`. Bug silencieux, pas d'erreur visible, frustrant pour les utilisateurs.

**How to apply:**
1. Avant de réécrire `get_user_titles`, LIRE la version actuelle (migration la plus récente)
2. Vérifier que `'unlocks', t.unlocks` est dans CHAQUE json_build_object (généraux + faction)
3. Plus généralement : ne jamais retirer un champ du retour d'une RPC sans vérifier qui le consomme côté frontend

## Il n'y a pas de table `fragments`

Le catalogue des Fragments est `title_fragments`. Côté Shopify, la clé d'un Fragment est le
`system.handle` du métaobjet Illustration (type `illustrations`, au pluriel) — jamais le tag
produit `fragment:*`, dont la casse varie (migs 251-253).

## Toute fonction SECURITY DEFINER qui reçoit `p_user_id` vérifie l'appelant

**Le piège** (audit du 27/09/2026, migs 346-348) : 41 fonctions `SECURITY DEFINER` agissaient
pour le `p_user_id` **fourni par l'appelant** sans jamais vérifier qu'il était ce joueur — 33
appelables même sans connexion. N'importe qui pouvait supprimer un lieu, écrire un message,
changer des titres **au nom d'un autre**. Le backlog les croyait « protégées par `auth.uid()`
en interne » : c'était faux pour toutes.

**Why:** `SECURITY DEFINER` passe au-dessus des RLS ; la fonction est alors la seule barrière.
Un paramètre `p_user_id` venu du client n'est qu'une affirmation de l'appelant.

**How to apply :**
1. Première instruction du corps, sans exception :
   ```sql
   IF p_user_id IS DISTINCT FROM auth.uid()::text THEN
     RAISE EXCEPTION 'Action refusée : tu ne peux agir que pour ton propre compte' USING ERRCODE = '42501';
   END IF;
   ```
   (Formulaire public où l'identifiant peut manquer : `p_user_id IS NOT NULL AND …`.)
2. Mieux encore pour du neuf : **ne pas prendre `p_user_id`**, lire `auth.uid()` dans le corps.
3. Fonction réservée à d'autres fonctions ou déclencheurs : `REVOKE EXECUTE … FROM PUBLIC, anon, authenticated`.
4. Tester avant d'appliquer : migrations + tentatives d'usurpation dans une transaction
   `BEGIN … ROLLBACK` (`supabase db query --linked -f`), `request.jwt.claims` réglé sur un compte A,
   appels au nom d'un compte B → tous doivent lever `insufficient_privilege`.
5. Requête d'audit à relancer (doit renvoyer 0 ligne exposée) :
   ```sql
   select p.proname from pg_proc p
    where p.pronamespace = 'public'::regnamespace and p.prosecdef
      and pg_get_function_identity_arguments(p.oid) ~* 'p_user_id'
      and pg_get_functiondef(p.oid) !~* '(auth\.uid\(\)|auth\.jwt\(\)|auth\.role\(\)|_is_admin\(\)|_is_staff\(\))'
      and pg_get_functiondef(p.oid) ~* '(insert\s+into|update\s+[a-z_.]+\s+set|delete\s+from)'
      and has_function_privilege('authenticated', p.oid, 'execute');
   ```

## Deux sessions, deux worktrees : réserver les numéros de migration, et `db push` voit l'autre

**Le piège** (06/10/2026, pin GPS et « Tous les titres » en parallèle) : l'autre session avait
appliqué sa 427 en prod depuis son worktree ; mon `db push` refusait (`DbPushMissingLocalError`) et
proposait `migration repair --status reverted 427` — qui aurait effacé sa trace.

**How to apply :** réserver ses numéros par message à l'autre session **avant** d'écrire. Si
`db push` réclame une migration distante absente : ne jamais `repair` ; copier le fichier depuis
l'autre worktree, **sans le committer**, le temps du push (`--dry-run` d'abord : seule la sienne doit
partir), puis le retirer. Une migration numérotée sous la dernière appliquée demande `--include-all`.

**Le CLI ne compare que le numéro** (08/10, trois sessions sur 462 à 469) : si une autre session a déjà
appliqué une `465_autre_nom`, ma `465_mienne` passe pour appliquée — le dry-run dit « à jour » et rien ne
part, sans erreur. Juste avant le push, lire le nom en prod :
`select version, name from supabase_migrations.schema_migrations order by version desc limit 5`.

## Une migration qui retire une clé lue par le front en ligne casse la prod si elle passe avant lui

**Le piège** (07/10/2026, mig 433) : `get_mes_titres` perdait sa clé `autreEpoque`, que la V2 en
ligne exigeait (`liste(...)` lève sur `undefined`). Le plan disait « front d'abord », mais la
migration a été poussée avant le déploiement : « Tous les titres » en erreur en prod jusqu'au 1.2.3.

**How to apply :** une migration ne retire jamais une clé, une colonne ou un paramètre que le front
**déployé** lit encore. Soit la garder (vide) jusqu'au déploiement puis la retirer dans une
migration suivante, soit déployer le front d'abord **et** n'écrire le fichier qu'après. Un ordre
écrit dans un message ne protège pas : le fichier poussé peut partir avec le premier `db push`.

## Le Site URL de la prod se règle au tableau de bord, jamais par `config push`

**Le piège** (constaté à la bascule, 07/10/2026) : le Site URL de la prod valait
`http://localhost:3000/`, la valeur de `supabase/config.toml` (local). Tout lien d'e-mail sans
adresse de retour acceptée (changement d'e-mail, confirmation) renvoyait vers localhost.

**How to apply :** ne jamais lancer `supabase config push` vers la prod (il recopie `config.toml`).
Le réglage de prod, au tableau de bord → Authentication → URL Configuration : Site URL
`https://app.runesdechene.com`, Redirect URLs `https://app.runesdechene.com/**` (+ l'entrée locale).

## « Confirm email » doit rester activé, et la fiche naît à la confirmation

**Le piège** (07-08/10/2026) : « Confirm email » était coupé. Demander un code pour une adresse
inconnue créait aussitôt un compte **confirmé** (0,1 s, sans code saisi) et, par
`on_auth_user_created`, sa fiche : une faute de frappe laissait un « Explorateur 4DDF », un script
créait `df-audit-…@example.com`, et `handle_new_user` rattachait à ce compte la fiche existante au
même e-mail (ancien compte, client Shopify) sans preuve que l'adresse lui appartient.

**How to apply :** « Confirm email » activé (tableau de bord → Authentication → Sign In /
Providers), le modèle « Confirm sign up » porte `{{ .Token }}` (la V2 demande un code, pas un
lien). La fiche naît à la confirmation (mig 455 : `on_auth_user_created` seulement si confirmé
d'emblée, `on_auth_user_confirmed` sinon). Signe d'un compte créé sans humain : confirmé moins
d'une seconde après sa création. Demander un code laisse une ligne « en attente » dans
`auth.users`, sans fiche : invisible dans l'appli.

## Une ligne neuve dans « Sur les chemins » doit aussi entrer dans `_auteur_du_chemin`

**Le piège** (11/10/2026, mig 481) : la 449 a ajouté les énigmes percées au fil (`enigme:<qui>:<culture>:<jour>`)
sans toucher `_auteur_du_chemin`. `saluer` levait « Introuvable », l'appli retirait le cœur posé d'avance :
« le like ne reste pas », pendant quatre jours, sans erreur visible ailleurs que dans la réponse de l'RPC.

**How to apply :** tout nouveau type d'événement de `sur_les_chemins` → un `WHEN` dans `_auteur_du_chemin`
(qui le salue, avec les mêmes conditions que la ligne du fil), une phrase de `salut` dans la cloche
(`features/notifications/lib/phrase.ts`), et un test qui appelle `saluer` sur une vraie ligne.

## Une nouvelle table de liaison rend ambigus les `select` imbriqués de PostgREST

**Le piège** (11/10/2026) : `coeurs_mot (contribution_id, user_id)` relie elle aussi
`place_contributions` à `users`. Le `select('… users ( first_name )')` de seo-pages a alors
reçu PGRST201 (« more than one relationship was found ») et la génération s'est arrêtée,
sans bruit, pendant des semaines.

**How to apply :** une table qui porte deux clés étrangères vers deux tables déjà reliées crée
un second chemin. Avant de la créer, chercher les `select` imbriqués entre ces deux tables
(appli, Hub, seo-pages) ; dans le code, toujours nommer la clé :
`users!place_contributions_user_id_fkey ( … )`.

## Sécurité — les règles posées par l'audit du 11/10/2026 (migs 489-495)

**Le piège** : des politiques « Service role can manage … » écrites `FOR ALL TO public USING
(true)` ouvraient l'écriture de 8 tables à la clé anon (le service_role passe outre la RLS : il
n'en a jamais besoin) ; `Public can create user accounts` laissait fabriquer un admin ; 250
fonctions SECURITY DEFINER s'appelaient sans compte par le EXECUTE que Postgres donne à PUBLIC.

**How to apply :**
- Jamais de politique `true` en écriture pour `public`, `anon` ou `authenticated` : l'équipe,
  c'est `public._is_admin()` ; un joueur, c'est sa ligne (`auth.uid()`).
- Une fonction naît fermée à anon (droits par défaut, mig 494) : une fonction qui doit servir
  sans compte (vitrine, carte des visiteurs, thème Shopify) se déclare `GRANT EXECUTE … TO anon`.
- Toute SECURITY DEFINER porte `SET search_path TO 'public'` (ou `public, extensions`).
- Une colonne privée de `users` (code postal, Shopify, appareil, connexions) ne se rouvre pas à
  la lecture des rôles publics : passer par une RPC qui ne rend que ce qui est dû.
- Les tests de sécurité vivent dans `supabase/tests/securite/` : les rejouer après toute
  migration qui touche aux politiques ou aux droits.

## Une fonction d'administration sans garde est ouverte à tout compte connecté

**Le piège** (14/10/2026, mig 512) : `rename_faction` — une fonction du Hub, donc pensée « pour
l'équipe » — tournait en `SECURITY DEFINER` avec EXECUTE pour `authenticated` et aucune garde : tout
joueur pouvait renommer une Compagnie (et lui faire perdre ses colonnes V2). Le chantier de conformité
du 11/10 l'avait manquée parce qu'elle ne reçoit pas de `p_user_id`.

**How to apply :** toute fonction appelée seulement par le Hub commence par
`IF NOT _is_admin() THEN PERFORM _refus('Réservé à l’équipe', 'role'); END IF;` (ou `_is_staff()`
pour la modération). Pour en auditer une : `prosecdef` + `has_function_privilege('authenticated', …)`
+ chercher `_is_admin`/`_is_staff` dans `prosrc`.

## Les tests de `supabase/tests/securite/` ne se rejouent pas par `db query`

**Le piège** (18/10/2026, mise en service de la mig 528) : les douze fichiers commencent par
`\ir ../../migrations/NNN_*.sql`, une méta-commande **psql**. `supabase db query --linked` passe par
l'API de gestion, qui reçoit la ligne comme du SQL et rend `42601: syntax error at or near "\"`.
La commande que le plan prescrivait ne pouvait donc rejouer aucun des douze. Et deux des migrations
réincluses ne sont pas rejouables du tout : les 489 et 492 portent des `DROP POLICY` sans
`IF EXISTS` sur des politiques que leur propre application a supprimées, d'où
`42704: policy "…" does not exist`.

**How to apply :** résoudre l'inclusion côté client avant d'envoyer le fichier — remplacer chaque
ligne `\ir <chemin>` par le contenu du fichier visé, puis `db query --linked -f` sur le résultat.
Pour les 489 et 492, retirer la ligne `\ir` : leurs contrôles valent contre l'état live, qui est ce
que la règle veut vérifier de toute façon. Un test neuf n'a pas besoin de la réinclusion quand sa
migration est déjà appliquée. Question restée ouverte : le `\ir` sert-il encore à quoi que ce soit
dans ces douze fichiers, ou faut-il l'en retirer partout ?

## La base renvoie des données, jamais une phrase affichée

**Le piège** (payé le 19/10/2026) : `get_profil_explorateur` fabriquait « Noble représentant des
Alpes-Maritimes » (migrations 355 et 406). Pour changer un mot (« Explorateur »), il fallait une
migration, et l'appli affichait la phrase sans pouvoir l'accorder elle-même. Uriel : « Elle devrait
vivre dans l'application, la phrase ! »

**How to apply :** une RPC renvoie les morceaux (`departement: 'des Alpes-Maritimes'`, `genre: 'f'`),
l'appli écrit la phrase et son accord (`features/compte/lib/accord.ts`). Un article officiel ou un
nom accordé rangé dans une table (`geo_departements.de_nom`, les titres masculin/féminin) est une
donnée : il a le droit de sortir de la base. Reste à traiter : `hub_compte` écrit « Énigme n° … ».

## Le redimensionnement d'images se paie à l'image : jamais pour les photos de lieux

**Le piège** (payé le 23/10/2026) : `/storage/v1/render/image/` facture chaque image d'origine
différente transformée dans le mois, 100 incluses dans le Pro, puis 5 $ les 1 000. Passer toutes les
photos de lieux par `aLaTaille` (01/10) a fait 9 327 transformations en trois semaines : les robots
visitent toutes les fiches SEO. Ces photos sont pourtant déjà réduites à l'envoi (grande 1920 px +
`_thumb.webp` 400 px).

**How to apply :** une image nombreuse (photos de lieux, tout ce qui grossit avec les contributions)
se réduit **à l'envoi**, et `aLaTaille` sert la grande ou sa vignette telle quelle. Le
redimensionnement à la volée reste pour les images rares (bannières, emblèmes, avatars). Quota :
Dashboard → Organization → Usage → *Storage Image Transformations*.

## Un envoi Storage en `upsert` demande aussi les droits de lecture et de mise à jour

**Le piège** (payé du 16 au 25/10/2026) : le Hub V2 envoie ses images avec `upsert: true`
(`shared/lib/envoi.ts`). Storage fait alors un INSERT … ON CONFLICT DO UPDATE : sans politique UPDATE
(et SELECT) sur le seau, l'envoi est refusé, « new row violates row-level security policy ». Le seau
`announcement-covers` n'avait que déposer et effacer (mig 222, ancien Hub) : aucune mise à jour n'a pu
porter d'image depuis la bascule, sans que personne ne le voie (mig 567).

**How to apply :** un seau où le Hub dépose a ses quatre politiques réservées à `_is_admin()` —
déposer, remplacer (UPDATE), lire (SELECT, ou lecture publique), effacer — comme `missives` (mig 543).

## Une colonne UNIQUE ne se « vide » pas avec `''`

**Le piège** (payé du 02/11 au 11/11/2026, mig 590) : « Supprimer mon compte » posait
`email_address = ''`. La colonne est `UNIQUE NOT NULL` : le premier compte supprimé a pris `''`, et
toutes les suppressions suivantes ont échoué sur `users_email_address_unique`, sans que personne le
voie. `handle_new_user` et `migrate_user_to_auth_id` posent encore `''` à la fusion d'un compte :
même risque, pas encore traité.

**How to apply :** pour effacer une valeur d'une colonne unique, une pierre tombale unique
(`'supprime:' || id`), ou NULL si la colonne l'accepte. Un test de suppression se joue avec un compte
déjà supprimé en base.

## Une photo de contribution a sa vignette à côté (11/11/2026)

**Le piège** : la vue « Photos » du Hub décodait 134 photos en 1920 px pour des cases de 180 px, 1 à 4 s
par clic de filtre (mesuré : 40 à 75 ms sans les images). Le bucket `community-photos` n'avait aucune vignette.

**How to apply :** comme les photos de lieux, toute image de `community-photos` a sa `<nom>_thumb.webp`
(400 px) : posée à l'envoi (`useEnvoi`), rattrapée par `scripts/vignettes-photos-communaute.mjs`, retirée
avec la photo (`nettoyer`). Une liste ou une grille affiche `Miniature` (vignette, photo entière en secours),
jamais l'original. Un nouvel endroit qui dépose dans ce bucket pose aussi la vignette.

## Une fonction appelée ligne à ligne coûte cher, et se mesure dans pg_stat_statements (17/12/2026)

**Le piège** : le coin du feu tardait à chaque ouverture. `_hauts_faits()` filtrait chaque découverte
de la semaine par `_est_porteur(user_id)` (437 appels pour 19 personnes), et `le_camp()` l'appelait
deux fois : 220 ms en moyenne, jusqu'à 5,6 s. Une fonction `SECURITY DEFINER` (ou `SET search_path`)
ne s'inline pas : chaque ligne paie un appel. La même requête recopiée à plat tournait en 30 ms, ce
qui cachait le problème.

**How to apply :** appeler une telle fonction sur les valeurs distinctes (`SELECT DISTINCT …` puis
filtre), jamais par ligne ; une fonction lourde lue deux fois passe par une CTE. Le vrai temps d'une
RPC se lit en lecture seule : `extensions.pg_stat_statements` (`calls`, `mean_exec_time`,
`max_exec_time`), le compte en lecture seule ne pouvant pas exécuter les fonctions.

## Une règle de `realtime.messages` s'évalue avec les droits de l'appelant (17/12/2026)

**Le piège** (mig 640) : la règle d'un canal privé appelait `_au_canal_du_camp(auth.uid())`, fermée à
`authenticated`. La règle échouait pour tout compte : le direct du camp coupé, sans erreur côté base.
Corrigé par la 641 avec `canal_du_camp()`, ouverte à l'appelant.

**How to apply :** une politique (de `realtime.messages` comme d'une table) n'appelle qu'une fonction
que le rôle visé peut exécuter (`has_function_privilege('authenticated', …, 'execute')`). Et Realtime
ne vérifie qu'à l'abonnement, pas à chaque signal : on ne peut pas y lier le contenu d'un message à
son auteur. Tester l'abonnement refusé sans compte avec un petit script supabase-js (`CHANNEL_ERROR`).

## Une migration qui attend l'accord d'Uriel reste hors de `main` (21/12/2026)

**Le piège** (mig 654, évité de justesse) : `db push` applique **toutes** les migrations en attente.
Un fichier `NNN` poussé sur `main` sans être appliqué partirait en prod au prochain `db push` d'une
autre session, venue pour la sienne, sans que personne ait relu son SQL.

**How to apply :** une migration non appliquée attend sur sa branche, jamais sur `main`, jusqu'à
l'accord d'Uriel. Avant chaque `db push`, le `--dry-run` ne doit lister que ses propres migrations :
une autre dans la liste, on s'arrête et on demande.
