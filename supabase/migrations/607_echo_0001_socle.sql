-- WHY: le socle d'Écho, version 1.0.0 : tout ce qu'Écho met dans une base, rejouable.
--      Sur une base neuve, il crée les tables, les règles, le stockage, les fonctions et le réveil.
--      Sur une base qui a déjà Écho (le Hub de Runes de Chêne, migrations 539 à 605), il ne crée rien :
--      il réécrit les fonctions à l'identique, sauf qu'elles lisent le projet par son branchement
--      (echo_personnes, echo_listes, echo_liste_membres, echo_url_envoi) au lieu de ses tables.
--      Les fonctions sont les dernières définitions des migrations 539 à 605, à vérifier contre la base
--      live avant de pousser (scripts du dépôt echo, INSTALLER.md).
-- Prérequis : le branchement du projet (modeles/branchement.sql), appliqué avant ce fichier.

DO $$
DECLARE
  v_manque text[] := ARRAY[]::text[];
BEGIN
  IF to_regclass('public.echo_personnes') IS NULL THEN v_manque := v_manque || 'echo_personnes'; END IF;
  IF to_regprocedure('public.echo_listes()') IS NULL THEN v_manque := v_manque || 'echo_listes()'; END IF;
  IF to_regprocedure('public.echo_liste_membres(text)') IS NULL THEN v_manque := v_manque || 'echo_liste_membres(text)'; END IF;
  IF to_regprocedure('public.echo_url_envoi()') IS NULL THEN v_manque := v_manque || 'echo_url_envoi()'; END IF;
  IF to_regprocedure('public._is_admin()') IS NULL THEN v_manque := v_manque || '_is_admin()'; END IF;
  IF to_regprocedure('public._refus(text, text)') IS NULL THEN v_manque := v_manque || '_refus(text, text)'; END IF;
  IF cardinality(v_manque) > 0 THEN
    RAISE EXCEPTION 'Écho : le branchement du projet manque (%). Appliquer d''abord modeles/branchement.sql, rempli.', array_to_string(v_manque, ', ');
  END IF;
END $$;

CREATE EXTENSION IF NOT EXISTS pg_cron;
CREATE EXTENSION IF NOT EXISTS pg_net;

-- ── Les tables ───────────────────────────────────────────────────────────────
-- Les personnes sont celles du projet : `user_id` porte l'identifiant de echo_personnes. Les clés étrangères
-- vers sa table sont du branchement (le Hub a les siennes vers users).

CREATE TABLE IF NOT EXISTS public.missives (
  id            bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  modele        text NOT NULL CHECK (modele IN ('missive', 'fragment', 'carnet', 'lettre')),
  couleurs      jsonb NOT NULL,
  contenu       jsonb NOT NULL,
  -- la lettre telle qu'elle part (photos penchées par l'éditeur), sinon le contenu
  contenu_envoi jsonb,
  objet         text NOT NULL,
  apercu        text,
  -- une clé de echo_listes()
  liste         text,
  statut        text NOT NULL DEFAULT 'brouillon' CHECK (statut IN ('brouillon', 'programmee', 'en_cours', 'envoyee', 'automatique')),
  programmee_le timestamptz,
  envoyee_le    timestamptz,
  cree_le       timestamptz NOT NULL DEFAULT now(),
  supprimee_le  timestamptz
);
CREATE INDEX IF NOT EXISTS missives_a_envoyer ON public.missives (programmee_le) WHERE statut = 'programmee';

CREATE TABLE IF NOT EXISTS public.missive_envois (
  missive_id bigint NOT NULL REFERENCES public.missives(id) ON DELETE CASCADE,
  user_id    varchar NOT NULL,
  -- en_route : pris par un réveil, en cours d'envoi (missives_prendre_lot).
  statut     text NOT NULL DEFAULT 'a_envoyer' CHECK (statut IN ('a_envoyer', 'en_route', 'envoye', 'echec', 'rebond', 'plainte')),
  resend_id  text,
  erreur     text,
  envoye_le  timestamptz,
  ouvert_le  timestamptz,
  clique_le  timestamptz,
  PRIMARY KEY (missive_id, user_id)
);
CREATE INDEX IF NOT EXISTS missive_envois_user ON public.missive_envois (user_id);
CREATE INDEX IF NOT EXISTS missive_envois_resend ON public.missive_envois (resend_id) WHERE resend_id IS NOT NULL;

-- Les suites sont des lignes du projet (son branchement les pose), ses déclencheurs y inscrivent par _inscrire.
CREATE TABLE IF NOT EXISTS public.suites (
  cle           text PRIMARY KEY,
  nom           text NOT NULL,
  -- une suite qui exige l'accord aux nouvelles ; sinon, elle s'adresse à des clients (sauf désabonnés)
  exige_accord  boolean NOT NULL,
  active        boolean NOT NULL DEFAULT false,
  active_depuis timestamptz
);

CREATE TABLE IF NOT EXISTS public.suite_etapes (
  id         bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  suite      text NOT NULL REFERENCES public.suites(cle),
  jour       integer NOT NULL CHECK (jour >= 0),
  missive_id bigint NOT NULL UNIQUE REFERENCES public.missives(id) ON DELETE CASCADE,
  UNIQUE (suite, jour)
);

CREATE TABLE IF NOT EXISTS public.suite_inscriptions (
  suite        text NOT NULL REFERENCES public.suites(cle),
  user_id      varchar NOT NULL,
  inscrit_le   timestamptz NOT NULL DEFAULT now(),
  jour_fait    integer,      -- le jour de la dernière étape envoyée ; NULL avant la première
  prochaine_le timestamptz,  -- quand part l'étape suivante ; NULL : la suite est finie
  arretee_le   timestamptz,  -- un achat arrête la Bienvenue
  PRIMARY KEY (suite, user_id)
);
CREATE INDEX IF NOT EXISTS suite_inscriptions_dues ON public.suite_inscriptions (prochaine_le)
  WHERE arretee_le IS NULL AND prochaine_le IS NOT NULL;

CREATE TABLE IF NOT EXISTS public.echo_reponses (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  resend_id  text NOT NULL UNIQUE,
  user_id    varchar,
  missive_id bigint REFERENCES public.missives(id) ON DELETE SET NULL,
  de         text NOT NULL,
  nom        text,
  objet      text NOT NULL DEFAULT '',
  texte      text NOT NULL DEFAULT '',
  genre      text NOT NULL CHECK (genre IN ('reponse', 'absence', 'desabonnement')),
  recu_le    timestamptz NOT NULL,
  lu         boolean NOT NULL DEFAULT false,
  premiere   boolean NOT NULL DEFAULT false,
  cree_le    timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS echo_reponses_recu_le ON public.echo_reponses (recu_le DESC);
CREATE INDEX IF NOT EXISTS echo_reponses_user ON public.echo_reponses (user_id);

CREATE TABLE IF NOT EXISTS public.echo_messages (
  cle        text PRIMARY KEY,
  actif      boolean NOT NULL DEFAULT false,
  objet      text NOT NULL,
  texte      text NOT NULL,
  modifie_le timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.echo_envois_reponses (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  reponse_id uuid NOT NULL REFERENCES public.echo_reponses(id) ON DELETE CASCADE,
  texte      text NOT NULL,
  resend_id  text NOT NULL UNIQUE,
  envoye_le  timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS echo_envois_reponses_reponse ON public.echo_envois_reponses (reponse_id, envoye_le);

CREATE TABLE IF NOT EXISTS public.echo_signature (
  id         boolean PRIMARY KEY DEFAULT true CHECK (id),
  actif      boolean NOT NULL DEFAULT false,
  nom        text NOT NULL DEFAULT '',
  role       text NOT NULL DEFAULT '',
  logo       text NOT NULL DEFAULT '',
  site       text NOT NULL DEFAULT '',
  instagram  text NOT NULL DEFAULT '',
  modifie_le timestamptz NOT NULL DEFAULT now()
);

-- Lecture et écriture : l'équipe seule (_is_admin), ou les fonctions d'Écho. Le service role passe outre la RLS.
ALTER TABLE public.missives ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.missive_envois ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.suites ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.suite_etapes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.suite_inscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.echo_reponses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.echo_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.echo_envois_reponses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.echo_signature ENABLE ROW LEVEL SECURITY;

DO $$
DECLARE
  v_table text;
BEGIN
  FOREACH v_table IN ARRAY ARRAY['missives', 'missive_envois', 'suites', 'suite_etapes', 'suite_inscriptions'] LOOP
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = v_table AND policyname = v_table || '_equipe') THEN
      EXECUTE format('CREATE POLICY %I ON public.%I FOR ALL TO authenticated USING ((SELECT _is_admin())) WITH CHECK ((SELECT _is_admin()))',
                     v_table || '_equipe', v_table);
    END IF;
  END LOOP;
END $$;

REVOKE ALL ON public.missives, public.missive_envois, public.suites, public.suite_etapes, public.suite_inscriptions FROM anon;

-- ── Le stockage des images des lettres (photos, logo de la signature) ─────────
-- Public en lecture (les e-mails les affichent), écrit par l'équipe. Un réglage déjà posé n'est pas touché.
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES ('missives', 'missives', true, 10485760, ARRAY['image/jpeg', 'image/png', 'image/webp'])
ON CONFLICT (id) DO NOTHING;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'storage' AND tablename = 'objects' AND policyname = 'missives_deposer') THEN
    CREATE POLICY missives_deposer ON storage.objects FOR INSERT TO authenticated
      WITH CHECK (bucket_id = 'missives' AND public._is_admin());
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'storage' AND tablename = 'objects' AND policyname = 'missives_remplacer') THEN
    CREATE POLICY missives_remplacer ON storage.objects FOR UPDATE TO authenticated
      USING (bucket_id = 'missives' AND public._is_admin())
      WITH CHECK (bucket_id = 'missives' AND public._is_admin());
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'storage' AND tablename = 'objects' AND policyname = 'missives_effacer') THEN
    CREATE POLICY missives_effacer ON storage.objects FOR DELETE TO authenticated
      USING (bucket_id = 'missives' AND public._is_admin());
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'storage' AND tablename = 'objects' AND policyname = 'missives_lire') THEN
    CREATE POLICY missives_lire ON storage.objects FOR SELECT TO authenticated
      USING (bucket_id = 'missives' AND public._is_admin());
  END IF;
END $$;

-- ── Les fonctions ─────────────────────────────────────────────────────────────

-- missives_preparer (dernière définition : 545_missives_relecture.sql)
CREATE OR REPLACE FUNCTION public.missives_preparer()
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_missive record;
BEGIN
  FOR v_missive IN
    UPDATE missives SET statut = 'en_cours'
     WHERE statut = 'programmee' AND programmee_le <= now()
    RETURNING id, liste
  LOOP
    INSERT INTO missive_envois (missive_id, user_id)
    SELECT DISTINCT ON (lower(u.email)) v_missive.id, m.personne
      FROM echo_liste_membres(v_missive.liste) m
      JOIN echo_personnes u ON u.id = m.personne
     WHERE u.accord
     ORDER BY lower(u.email), u.id
    ON CONFLICT DO NOTHING;
  END LOOP;
END;
$function$;

-- missives_prendre_lot (dernière définition : 550_suites_reveil.sql)
CREATE OR REPLACE FUNCTION public.missives_prendre_lot(p_taille integer)
 RETURNS TABLE(missive_id bigint, user_id varchar, email text, prenom text)
 LANGUAGE sql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  WITH lot AS (
    SELECT e.missive_id, e.user_id
      FROM missive_envois e
      JOIN missives mi ON mi.id = e.missive_id
      JOIN echo_personnes u ON u.id = e.user_id
     WHERE e.statut = 'a_envoyer'
       AND ((mi.statut = 'en_cours' AND u.accord AND NOT u.supprimee)
         OR (mi.statut = 'automatique' AND _suite_permet(e.missive_id, e.user_id)))
     LIMIT p_taille
       FOR UPDATE OF e SKIP LOCKED
  )
  UPDATE missive_envois e SET statut = 'en_route'
    FROM lot, echo_personnes u
   WHERE e.missive_id = lot.missive_id AND e.user_id = lot.user_id AND u.id = e.user_id
  RETURNING e.missive_id, e.user_id, u.email::text,
            CASE WHEN btrim(u.prenom) IN ('', 'Un Voyageur', 'Client Shopify', 'Pionnier') THEN NULL
                 ELSE btrim(u.prenom) END;
$function$;

-- missives_noter (dernière définition : 541_missives_reveil.sql)
CREATE OR REPLACE FUNCTION public.missives_noter(p_resultats jsonb)
 RETURNS void
 LANGUAGE sql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  UPDATE missive_envois e
     SET statut = CASE WHEN r.resend_id IS NULL THEN 'echec' ELSE 'envoye' END,
         resend_id = r.resend_id,
         erreur = r.erreur,
         envoye_le = now()
    FROM jsonb_to_recordset(p_resultats) AS r(missive_id bigint, user_id varchar, resend_id text, erreur text)
   WHERE e.missive_id = r.missive_id AND e.user_id = r.user_id AND e.statut = 'en_route';
$function$;

-- missives_terminer (dernière définition : 541_missives_reveil.sql)
CREATE OR REPLACE FUNCTION public.missives_terminer()
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_id bigint;
BEGIN
  FOR v_id IN
    SELECT mi.id FROM missives mi
     WHERE mi.statut = 'en_cours'
       AND NOT EXISTS (
         SELECT 1 FROM missive_envois e JOIN echo_personnes u ON u.id = e.user_id
          WHERE e.missive_id = mi.id
            AND (e.statut = 'en_route' OR (e.statut = 'a_envoyer' AND u.accord AND NOT u.supprimee)))
  LOOP
    DELETE FROM missive_envois WHERE missive_id = v_id AND statut = 'a_envoyer';
    UPDATE missives SET statut = 'envoyee', envoyee_le = now() WHERE id = v_id;
  END LOOP;
END;
$function$;

-- _inscrire (dernière définition : 552_suites_relecture.sql)
CREATE OR REPLACE FUNCTION public._inscrire(p_suite text, p_user varchar)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_premier integer;
BEGIN
  IF NOT EXISTS (SELECT 1 FROM suites WHERE cle = p_suite AND active) THEN RETURN; END IF;

  -- Déjà dans la suite, sous cette fiche ou une autre de la même adresse.
  IF EXISTS (
    SELECT 1 FROM suite_inscriptions i
      JOIN echo_personnes autre ON autre.id = i.user_id
      JOIN echo_personnes moi ON moi.id = p_user
     WHERE i.suite = p_suite AND lower(autre.email) = lower(moi.email)
  ) THEN RETURN; END IF;

  SELECT min(jour) INTO v_premier FROM suite_etapes WHERE suite = p_suite;
  -- Une heure de marge : une commande passée au même moment arrête la Bienvenue avant son premier e-mail.
  INSERT INTO suite_inscriptions (suite, user_id, prochaine_le)
  VALUES (p_suite, p_user, now() + interval '1 hour' + v_premier * interval '1 day')
  ON CONFLICT DO NOTHING;
END;
$function$;

-- _suite_permet (dernière définition : 552_suites_relecture.sql)
CREATE OR REPLACE FUNCTION public._suite_permet(p_missive bigint, p_user varchar)
 RETURNS boolean
 LANGUAGE sql
 STABLE
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  SELECT EXISTS (
    SELECT 1
      FROM suite_etapes se
      JOIN suites s ON s.cle = se.suite AND s.active
      JOIN suite_inscriptions si ON si.suite = se.suite AND si.user_id = p_user
      JOIN echo_personnes u ON u.id = p_user
     WHERE se.missive_id = p_missive
       AND si.arretee_le IS NULL
       AND NOT u.supprimee
       AND (u.accord OR (NOT s.exige_accord AND u.accord_le IS NULL))
  );
$function$;

-- suites_preparer (dernière définition : 552_suites_relecture.sql)
CREATE OR REPLACE FUNCTION public.suites_preparer()
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_inscription record;
  v_etape record;
  v_suivant integer;
BEGIN
  -- Ce qu'une suite n'admet plus (achat, désabonnement, pause) ne part pas.
  DELETE FROM missive_envois e
   USING missives mi
   WHERE mi.id = e.missive_id AND mi.statut = 'automatique' AND e.statut = 'a_envoyer'
     AND NOT _suite_permet(e.missive_id, e.user_id);

  FOR v_inscription IN
    SELECT i.suite, i.user_id, i.jour_fait
      FROM suite_inscriptions i
      JOIN suites s ON s.cle = i.suite AND s.active
     WHERE i.arretee_le IS NULL AND i.prochaine_le <= now()
       FOR UPDATE OF i SKIP LOCKED
  LOOP
    SELECT se.jour, se.missive_id, (mi.objet <> '' AND mi.contenu_envoi IS NOT NULL) AS ecrit INTO v_etape
      FROM suite_etapes se JOIN missives mi ON mi.id = se.missive_id
     WHERE se.suite = v_inscription.suite AND se.jour > COALESCE(v_inscription.jour_fait, -1)
     ORDER BY se.jour LIMIT 1;

    IF NOT FOUND THEN
      UPDATE suite_inscriptions SET prochaine_le = NULL
       WHERE suite = v_inscription.suite AND user_id = v_inscription.user_id;
      CONTINUE;
    END IF;

    -- Un e-mail pas encore écrit ne part pas : la personne l'attend.
    CONTINUE WHEN NOT v_etape.ecrit;

    IF _suite_permet(v_etape.missive_id, v_inscription.user_id) THEN
      INSERT INTO missive_envois (missive_id, user_id)
      VALUES (v_etape.missive_id, v_inscription.user_id)
      ON CONFLICT DO NOTHING;
    END IF;

    SELECT min(jour) INTO v_suivant
      FROM suite_etapes WHERE suite = v_inscription.suite AND jour > v_etape.jour;
    UPDATE suite_inscriptions
       SET jour_fait = v_etape.jour,
           prochaine_le = now() + (v_suivant - v_etape.jour) * interval '1 day'  -- NULL : suite finie
     WHERE suite = v_inscription.suite AND user_id = v_inscription.user_id;
  END LOOP;
END;
$function$;

-- _reveiller_missives (dernière définition : 552_suites_relecture.sql)
CREATE OR REPLACE FUNCTION public._reveiller_missives()
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_url text;
  v_secret text;
BEGIN
  IF NOT EXISTS (SELECT 1 FROM missives WHERE statut = 'en_cours'
                                            OR (statut = 'programmee' AND programmee_le <= now()))
     AND NOT EXISTS (SELECT 1 FROM suite_inscriptions i JOIN suites s ON s.cle = i.suite AND s.active
                      WHERE i.arretee_le IS NULL AND i.prochaine_le <= now())
     AND NOT EXISTS (SELECT 1 FROM missive_envois e
                       JOIN suite_etapes se ON se.missive_id = e.missive_id
                       JOIN suites s ON s.cle = se.suite AND s.active
                      WHERE e.statut = 'a_envoyer') THEN
    RETURN;
  END IF;
  v_url := echo_url_envoi();
  -- Le secret vit dans Vault, jamais dans app_settings (lisible sans compte).
  SELECT decrypted_secret INTO v_secret FROM vault.decrypted_secrets WHERE name = 'missives_secret';
  IF v_url IS NULL OR v_secret IS NULL THEN
    RAISE WARNING 'missives : echo_url_envoi() (le branchement) ou missives_secret (Vault) manquant';
    RETURN;
  END IF;
  PERFORM net.http_post(
    url     := v_url,
    headers := jsonb_build_object('Content-Type', 'application/json', 'X-Missives-Secret', v_secret),
    body    := '{}'::jsonb,
    timeout_milliseconds := 60000
  );
END;
$function$;

-- hub_listes (dernière définition : 542_ambassadeurs_hub.sql)
CREATE OR REPLACE FUNCTION public.hub_listes()
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_resultat jsonb;
BEGIN
  IF NOT _is_admin() THEN PERFORM _refus('Réservé à l’équipe', 'role'); END IF;

  SELECT jsonb_agg(jsonb_build_object('cle', l.cle, 'personnes', c.personnes, 'avec_accord', c.avec_accord,
                                      'dernier', d.dernier)
                   ORDER BY l.ordre)
    INTO v_resultat
    FROM echo_listes() WITH ORDINALITY AS l(cle, ordre)
    CROSS JOIN LATERAL (
      SELECT count(*) AS personnes, count(*) FILTER (WHERE u.accord) AS avec_accord
        FROM echo_liste_membres(l.cle) m JOIN echo_personnes u ON u.id = m.personne
    ) c
    LEFT JOIN LATERAL (
      SELECT jsonb_build_object('objet', mi.objet, 'le', mi.envoyee_le) AS dernier
        FROM missives mi
       WHERE mi.liste = l.cle AND mi.statut = 'envoyee'
       ORDER BY mi.envoyee_le DESC
       LIMIT 1
    ) d ON true;

  RETURN v_resultat;
END;
$function$;

-- hub_envois (dernière définition : 599_supprimer_missive.sql)
CREATE OR REPLACE FUNCTION public.hub_envois()
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_resultat jsonb;
BEGIN
  IF NOT _is_admin() THEN PERFORM _refus('Réservé à l’équipe', 'role'); END IF;

  SELECT COALESCE(jsonb_agg(jsonb_build_object(
           'id', mi.id,
           'objet', mi.objet,
           'liste', mi.liste,
           'statut', mi.statut,
           'date', COALESCE(mi.envoyee_le, mi.programmee_le, mi.cree_le),
           'total', c.total,
           'envoyes', c.envoyes,
           'rebonds', c.rebonds,
           'echecs', c.echecs,
           'ouverts', c.ouverts,
           'clics', c.clics
         ) ORDER BY COALESCE(mi.envoyee_le, mi.programmee_le, mi.cree_le) DESC), '[]'::jsonb)
    INTO v_resultat
    FROM missives mi
    CROSS JOIN LATERAL (
      SELECT count(*) AS total,
             count(*) FILTER (WHERE e.statut IN ('envoye', 'rebond', 'plainte')) AS envoyes,
             count(*) FILTER (WHERE e.statut = 'rebond') AS rebonds,
             count(*) FILTER (WHERE e.statut = 'echec') AS echecs,
             count(e.ouvert_le) AS ouverts,
             count(e.clique_le) AS clics
        FROM missive_envois e
       WHERE e.missive_id = mi.id
    ) c
   WHERE mi.statut <> 'automatique' AND mi.supprimee_le IS NULL;

  RETURN v_resultat;
END;
$function$;

-- hub_enregistrer_missive (dernière définition : 551_suites_hub.sql)
CREATE OR REPLACE FUNCTION public.hub_enregistrer_missive(p jsonb)
 RETURNS bigint
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_id bigint := (p->>'id')::bigint;
BEGIN
  IF NOT _is_admin() THEN PERFORM _refus('Réservé à l’équipe', 'role'); END IF;

  IF v_id IS NULL THEN
    INSERT INTO missives (modele, couleurs, contenu, contenu_envoi, objet, apercu, liste)
    VALUES (p->>'modele', p->'couleurs', p->'contenu', p->'contenu_envoi', COALESCE(p->>'objet', ''), p->>'apercu', p->>'liste')
    RETURNING id INTO v_id;
    RETURN v_id;
  END IF;

  UPDATE missives
     SET modele = p->>'modele', couleurs = p->'couleurs', contenu = p->'contenu', contenu_envoi = p->'contenu_envoi',
         objet = COALESCE(p->>'objet', ''), apercu = p->>'apercu', liste = p->>'liste'
   WHERE id = v_id AND statut IN ('brouillon', 'programmee', 'automatique');
  IF NOT FOUND THEN PERFORM _refus('Cette Missive est déjà partie', 'statut'); END IF;
  RETURN v_id;
END;
$function$;

-- hub_programmer_missive (dernière définition : 543_missives_hub.sql)
CREATE OR REPLACE FUNCTION public.hub_programmer_missive(p_id bigint, p_quand timestamptz)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
BEGIN
  IF NOT _is_admin() THEN PERFORM _refus('Réservé à l’équipe', 'role'); END IF;
  UPDATE missives
     SET statut = 'programmee', programmee_le = COALESCE(p_quand, now())
   WHERE id = p_id AND statut IN ('brouillon', 'programmee') AND liste IS NOT NULL AND objet <> '';
  IF NOT FOUND THEN PERFORM _refus('Il faut une liste et un objet, et la Missive ne doit pas être partie', 'statut'); END IF;
END;
$function$;

-- hub_supprimer_missive (dernière définition : 599_supprimer_missive.sql)
CREATE OR REPLACE FUNCTION public.hub_supprimer_missive(p_id bigint)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
BEGIN
  IF NOT _is_admin() THEN PERFORM _refus('Réservé à l’équipe', 'role'); END IF;
  DELETE FROM missives WHERE id = p_id AND statut IN ('brouillon', 'programmee');
  IF FOUND THEN RETURN; END IF;
  UPDATE missives SET supprimee_le = now() WHERE id = p_id AND statut = 'envoyee';
  IF NOT FOUND THEN PERFORM _refus('Une Missive en cours d’envoi, ou d’une suite, ne se supprime pas ici', 'statut'); END IF;
END;
$function$;

-- hub_suites (dernière définition : 551_suites_hub.sql)
CREATE OR REPLACE FUNCTION public.hub_suites()
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_resultat jsonb;
BEGIN
  IF NOT _is_admin() THEN PERFORM _refus('Réservé à l’équipe', 'role'); END IF;

  SELECT jsonb_agg(jsonb_build_object(
           'cle', s.cle,
           'nom', s.nom,
           'active', s.active,
           'exige_accord', s.exige_accord,
           'en_cours', (SELECT count(*) FROM suite_inscriptions i
                         WHERE i.suite = s.cle AND i.arretee_le IS NULL AND i.prochaine_le IS NOT NULL),
           'finis', (SELECT count(*) FROM suite_inscriptions i
                      WHERE i.suite = s.cle AND i.arretee_le IS NULL AND i.prochaine_le IS NULL),
           'arretes', (SELECT count(*) FROM suite_inscriptions i WHERE i.suite = s.cle AND i.arretee_le IS NOT NULL),
           'etapes', (SELECT COALESCE(jsonb_agg(jsonb_build_object(
                        'id', se.id,
                        'jour', se.jour,
                        'missive_id', se.missive_id,
                        'objet', mi.objet,
                        'envoyes', (SELECT count(*) FROM missive_envois e
                                     WHERE e.missive_id = se.missive_id AND e.statut IN ('envoye', 'rebond', 'plainte')),
                        'ouverts', (SELECT count(e.ouvert_le) FROM missive_envois e WHERE e.missive_id = se.missive_id),
                        'clics', (SELECT count(e.clique_le) FROM missive_envois e WHERE e.missive_id = se.missive_id)
                      ) ORDER BY se.jour), '[]'::jsonb)
                        FROM suite_etapes se JOIN missives mi ON mi.id = se.missive_id
                       WHERE se.suite = s.cle)
         ) ORDER BY array_position(ARRAY['bienvenue', 'stand', 'apres_achat'], s.cle))
    INTO v_resultat
    FROM suites s;

  RETURN v_resultat;
END;
$function$;

-- hub_activer_suite (dernière définition : 552_suites_relecture.sql)
CREATE OR REPLACE FUNCTION public.hub_activer_suite(p_cle text, p_active boolean)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
BEGIN
  IF NOT _is_admin() THEN PERFORM _refus('Réservé à l’équipe', 'role'); END IF;
  IF p_active AND NOT EXISTS (SELECT 1 FROM suite_etapes WHERE suite = p_cle) THEN
    PERFORM _refus('Écris d’abord son premier e-mail', 'etapes');
  END IF;
  IF p_active AND EXISTS (SELECT 1 FROM suite_etapes se JOIN missives mi ON mi.id = se.missive_id
                           WHERE se.suite = p_cle AND (mi.objet = '' OR mi.contenu_envoi IS NULL)) THEN
    PERFORM _refus('Un de ses e-mails n’est pas encore écrit : donne-lui un objet et enregistre-le', 'etapes');
  END IF;
  UPDATE suites SET active = p_active, active_depuis = COALESCE(active_depuis, CASE WHEN p_active THEN now() END)
   WHERE cle = p_cle;
END;
$function$;

-- hub_ajouter_etape (dernière définition : 551_suites_hub.sql)
CREATE OR REPLACE FUNCTION public.hub_ajouter_etape(p_cle text, p_jour integer, p jsonb)
 RETURNS bigint
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_id bigint;
BEGIN
  IF NOT _is_admin() THEN PERFORM _refus('Réservé à l’équipe', 'role'); END IF;
  IF EXISTS (SELECT 1 FROM suite_etapes WHERE suite = p_cle AND jour = p_jour) THEN
    PERFORM _refus('Ce jour a déjà son e-mail', 'jour');
  END IF;
  v_id := hub_enregistrer_missive(p - 'id' - 'liste');
  UPDATE missives SET statut = 'automatique' WHERE id = v_id;
  INSERT INTO suite_etapes (suite, jour, missive_id) VALUES (p_cle, p_jour, v_id);
  RETURN v_id;
END;
$function$;

-- hub_regler_etape (dernière définition : 551_suites_hub.sql)
CREATE OR REPLACE FUNCTION public.hub_regler_etape(p_id bigint, p_jour integer)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
BEGIN
  IF NOT _is_admin() THEN PERFORM _refus('Réservé à l’équipe', 'role'); END IF;
  IF EXISTS (SELECT 1 FROM suite_etapes autre JOIN suite_etapes moi ON moi.suite = autre.suite
              WHERE moi.id = p_id AND autre.id <> p_id AND autre.jour = p_jour) THEN
    PERFORM _refus('Ce jour a déjà son e-mail', 'jour');
  END IF;
  UPDATE suite_etapes SET jour = p_jour WHERE id = p_id;
END;
$function$;

-- hub_retirer_etape (dernière définition : 552_suites_relecture.sql)
CREATE OR REPLACE FUNCTION public.hub_retirer_etape(p_id bigint)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_missive bigint;
  v_suite text;
BEGIN
  IF NOT _is_admin() THEN PERFORM _refus('Réservé à l’équipe', 'role'); END IF;
  SELECT missive_id, suite INTO v_missive, v_suite FROM suite_etapes WHERE id = p_id;
  -- Verrouillés : un réveil ne peut pas prendre un envoi de cette étape pendant qu'on la retire.
  PERFORM 1 FROM missive_envois WHERE missive_id = v_missive FOR UPDATE;
  IF EXISTS (SELECT 1 FROM missive_envois WHERE missive_id = v_missive AND statut <> 'a_envoyer') THEN
    PERFORM _refus('Cet e-mail est déjà parti, change-le plutôt', 'envois');
  END IF;
  IF (SELECT active FROM suites WHERE cle = v_suite)
     AND NOT EXISTS (SELECT 1 FROM suite_etapes WHERE suite = v_suite AND id <> p_id) THEN
    PERFORM _refus('Une suite active garde au moins un e-mail : mets-la d’abord en pause', 'etapes');
  END IF;
  DELETE FROM missives WHERE id = v_missive;  -- l'étape et ses envois à faire suivent (ON DELETE CASCADE)
END;
$function$;

-- echo_reponses (dernière définition : 603_echo_repondre.sql)
CREATE OR REPLACE FUNCTION public.echo_reponses()
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_resultat jsonb;
BEGIN
  IF NOT _is_admin() THEN PERFORM _refus('Réservé à l’équipe', 'role'); END IF;

  SELECT COALESCE(jsonb_agg(t.l ORDER BY t.recu_le DESC), '[]'::jsonb)
    INTO v_resultat
    FROM (
      SELECT jsonb_build_object(
               'id', r.id,
               'de', r.de,
               'nom', COALESCE(NULLIF(trim(u.prenom), ''), r.nom),
               'objet', r.objet,
               'texte', r.texte,
               'genre', r.genre,
               'recu_le', r.recu_le,
               'lu', r.lu,
               'premiere', r.premiere,
               'abonne', COALESCE(u.accord, false),
               'lettre', mi.objet,
               'envoyees', COALESCE((
                 SELECT jsonb_agg(jsonb_build_object('texte', e.texte, 'envoye_le', e.envoye_le) ORDER BY e.envoye_le)
                   FROM echo_envois_reponses e WHERE e.reponse_id = r.id
               ), '[]'::jsonb)
             ) AS l, r.recu_le
        FROM echo_reponses r
        LEFT JOIN echo_personnes u ON u.id = r.user_id
        LEFT JOIN missives mi ON mi.id = r.missive_id
       ORDER BY r.recu_le DESC
       LIMIT 300
    ) t;

  RETURN v_resultat;
END;
$function$;

-- echo_marquer_reponse (dernière définition : 601_echo_reponses.sql)
CREATE OR REPLACE FUNCTION public.echo_marquer_reponse(p_id uuid, p_lu boolean)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
BEGIN
  IF NOT _is_admin() THEN PERFORM _refus('Réservé à l’équipe', 'role'); END IF;
  UPDATE echo_reponses SET lu = p_lu WHERE id = p_id;
END;
$function$;

-- echo_message (dernière définition : 601_echo_reponses.sql)
CREATE OR REPLACE FUNCTION public.echo_message(p_cle text)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_message jsonb;
BEGIN
  IF NOT _is_admin() THEN PERFORM _refus('Réservé à l’équipe', 'role'); END IF;
  SELECT jsonb_build_object('actif', actif, 'objet', objet, 'texte', texte)
    INTO v_message FROM echo_messages WHERE cle = p_cle;
  RETURN v_message;
END;
$function$;

-- echo_enregistrer_message (dernière définition : 601_echo_reponses.sql)
CREATE OR REPLACE FUNCTION public.echo_enregistrer_message(p_cle text, p_actif boolean, p_objet text, p_texte text)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
BEGIN
  IF NOT _is_admin() THEN PERFORM _refus('Réservé à l’équipe', 'role'); END IF;
  IF btrim(p_objet) = '' OR btrim(p_texte) = '' THEN PERFORM _refus('Le message a besoin d’un objet et d’un texte', 'vide'); END IF;
  UPDATE echo_messages SET actif = p_actif, objet = p_objet, texte = p_texte, modifie_le = now() WHERE cle = p_cle;
  IF NOT FOUND THEN PERFORM _refus('Message inconnu', 'cle'); END IF;
END;
$function$;

-- echo_signature (dernière définition : 604_echo_signature.sql)
CREATE OR REPLACE FUNCTION public.echo_signature()
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_signature jsonb;
BEGIN
  IF NOT _is_admin() THEN PERFORM _refus('Réservé à l’équipe', 'role'); END IF;
  SELECT jsonb_build_object('actif', actif, 'nom', nom, 'role', role, 'logo', logo, 'site', site, 'instagram', instagram)
    INTO v_signature FROM echo_signature;
  RETURN v_signature;
END;
$function$;

-- echo_enregistrer_signature (dernière définition : 605_echo_signature_where.sql)
CREATE OR REPLACE FUNCTION public.echo_enregistrer_signature(p_actif boolean, p_nom text, p_role text, p_logo text, p_site text, p_instagram text)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
BEGIN
  IF NOT _is_admin() THEN PERFORM _refus('Réservé à l’équipe', 'role'); END IF;
  IF p_actif AND btrim(p_nom) = '' THEN PERFORM _refus('La signature a besoin d’un nom', 'vide'); END IF;
  IF btrim(p_logo) <> '' AND p_logo !~ '^https://' THEN PERFORM _refus('Le logo doit être une adresse https', 'logo'); END IF;
  UPDATE echo_signature
     SET actif = p_actif, nom = btrim(p_nom), role = btrim(p_role), logo = btrim(p_logo),
         site = btrim(p_site), instagram = btrim(p_instagram), modifie_le = now()
   WHERE id;
END;
$function$;

-- ── Les droits ───────────────────────────────────────────────────────────────
-- L'envoi et les suites : le service role seul (la fonction missives-envoyer). Les écrans : l'équipe connectée,
-- chaque fonction vérifiant _is_admin(). Les rouages internes : personne.

REVOKE ALL ON FUNCTION public.missives_preparer(), public.missives_prendre_lot(integer),
  public.missives_noter(jsonb), public.missives_terminer(), public.suites_preparer() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.missives_preparer(), public.missives_prendre_lot(integer),
  public.missives_noter(jsonb), public.missives_terminer(), public.suites_preparer() TO service_role;
REVOKE ALL ON FUNCTION public._reveiller_missives(), public._inscrire(text, varchar),
  public._suite_permet(bigint, varchar) FROM PUBLIC, anon, authenticated;

REVOKE ALL ON FUNCTION public.hub_listes(), public.hub_envois(), public.hub_enregistrer_missive(jsonb),
  public.hub_programmer_missive(bigint, timestamptz), public.hub_supprimer_missive(bigint), public.hub_suites(),
  public.hub_activer_suite(text, boolean), public.hub_ajouter_etape(text, integer, jsonb),
  public.hub_regler_etape(bigint, integer), public.hub_retirer_etape(bigint),
  public.echo_reponses(), public.echo_marquer_reponse(uuid, boolean), public.echo_message(text),
  public.echo_enregistrer_message(text, boolean, text, text), public.echo_signature(),
  public.echo_enregistrer_signature(boolean, text, text, text, text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.hub_listes(), public.hub_envois(), public.hub_enregistrer_missive(jsonb),
  public.hub_programmer_missive(bigint, timestamptz), public.hub_supprimer_missive(bigint), public.hub_suites(),
  public.hub_activer_suite(text, boolean), public.hub_ajouter_etape(text, integer, jsonb),
  public.hub_regler_etape(bigint, integer), public.hub_retirer_etape(bigint),
  public.echo_reponses(), public.echo_marquer_reponse(uuid, boolean), public.echo_message(text),
  public.echo_enregistrer_message(text, boolean, text, text), public.echo_signature(),
  public.echo_enregistrer_signature(boolean, text, text, text, text, text) TO authenticated;

-- ── Ce qui naît éteint ───────────────────────────────────────────────────────
-- Le message de première réponse et la signature : une ligne chacun, éteinte. Une ligne déjà là n'est pas touchée.
INSERT INTO public.echo_messages (cle, actif, objet, texte) VALUES (
  'premiere_reponse',
  false,
  'Merci pour ta réponse',
  E'Merci pour ta réponse, {prénom}, elle me fait vraiment plaisir.\n\nSi tu as deux minutes, j’aimerais mieux te connaître pour t’écrire des choses qui te parlent :\n\n{questionnaire}'
) ON CONFLICT (cle) DO NOTHING;
INSERT INTO public.echo_signature (id) VALUES (true) ON CONFLICT (id) DO NOTHING;

-- ── Le réveil ────────────────────────────────────────────────────────────────
-- Toutes les 5 minutes : s'il y a quelque chose à envoyer, la fonction missives-envoyer est appelée (echo_url_envoi(),
-- avec le secret « missives_secret » de Vault). Une tâche du même nom est mise à jour, pas doublée.
SELECT cron.schedule('missives_envoi', '*/5 * * * *', $$SELECT public._reveiller_missives()$$);
