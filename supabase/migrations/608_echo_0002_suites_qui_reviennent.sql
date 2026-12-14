-- WHY: Écho 1.2.0 — une suite peut revenir (un anniversaire, chaque année). Avant, une personne n'entrait qu'une
--      fois dans une suite (suite_inscriptions : une ligne par suite et par personne) et ne recevait qu'une fois
--      chaque e-mail (missive_envois : une ligne par e-mail et par personne).
--      1. suites.revient_apres : le nombre de jours après lequel une personne peut y revenir ; NULL, jamais (les
--         suites d'avant ne changent pas).
--      2. Un tour par passage : suite_inscriptions.tour, et missive_envois.tour dans sa clé. Une lettre envoyée à
--         une liste reste au tour 0 : une personne la reçoit toujours une seule fois.
--      3. _inscrire fait revenir une personne dont le dernier passage est fini et a commencé il y a au moins
--         revient_apres jours ; suites_preparer et missives_prendre_lot portent le tour.
--      Les trois fonctions sont celles du socle (0001_socle.sql), recopiées entières ; seul le delta change.
-- SCHEMA CHECKED (14/12/2026) : 0001_socle.sql, appliqué au Hub le 13/12/2026 (sa migration 607).

ALTER TABLE public.suites ADD COLUMN IF NOT EXISTS revient_apres integer CHECK (revient_apres > 0);
ALTER TABLE public.suite_inscriptions ADD COLUMN IF NOT EXISTS tour integer NOT NULL DEFAULT 0;
ALTER TABLE public.missive_envois ADD COLUMN IF NOT EXISTS tour integer NOT NULL DEFAULT 0;
ALTER TABLE public.missive_envois DROP CONSTRAINT IF EXISTS missive_envois_pkey;
ALTER TABLE public.missive_envois ADD PRIMARY KEY (missive_id, user_id, tour);

CREATE OR REPLACE FUNCTION public._inscrire(p_suite text, p_user varchar)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_premier integer;
  v_revient integer;
  v_dernier record;
BEGIN
  SELECT revient_apres INTO v_revient FROM suites WHERE cle = p_suite AND active;
  IF NOT FOUND THEN RETURN; END IF;

  -- Le dernier passage dans la suite, sous cette fiche ou une autre de la même adresse.
  SELECT i.user_id, i.tour, i.inscrit_le, i.prochaine_le INTO v_dernier
    FROM suite_inscriptions i
    JOIN echo_personnes autre ON autre.id = i.user_id
    JOIN echo_personnes moi ON moi.id = p_user
   WHERE i.suite = p_suite AND lower(autre.email) = lower(moi.email)
   ORDER BY i.tour DESC LIMIT 1;

  IF FOUND THEN
    -- Déjà dedans, ou une suite qui ne revient pas, ou trop tôt : rien.
    IF v_revient IS NULL OR v_dernier.prochaine_le IS NOT NULL
       OR v_dernier.inscrit_le > now() - v_revient * interval '1 day' THEN
      RETURN;
    END IF;
    DELETE FROM suite_inscriptions WHERE suite = p_suite AND user_id = v_dernier.user_id;
  END IF;

  SELECT min(jour) INTO v_premier FROM suite_etapes WHERE suite = p_suite;
  -- Une heure de marge : une commande passée au même moment arrête la Bienvenue avant son premier e-mail.
  INSERT INTO suite_inscriptions (suite, user_id, prochaine_le, tour)
  VALUES (p_suite, p_user, now() + interval '1 hour' + v_premier * interval '1 day', COALESCE(v_dernier.tour + 1, 0))
  ON CONFLICT DO NOTHING;
END;
$function$;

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
    SELECT i.suite, i.user_id, i.jour_fait, i.tour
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
      INSERT INTO missive_envois (missive_id, user_id, tour)
      VALUES (v_etape.missive_id, v_inscription.user_id, v_inscription.tour)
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

CREATE OR REPLACE FUNCTION public.missives_prendre_lot(p_taille integer)
 RETURNS TABLE(missive_id bigint, user_id varchar, email text, prenom text)
 LANGUAGE sql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  WITH lot AS (
    SELECT e.missive_id, e.user_id, e.tour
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
   WHERE e.missive_id = lot.missive_id AND e.user_id = lot.user_id AND e.tour = lot.tour AND u.id = e.user_id
  RETURNING e.missive_id, e.user_id, u.email::text,
            CASE WHEN btrim(u.prenom) IN ('', 'Un Voyageur', 'Client Shopify', 'Pionnier') THEN NULL
                 ELSE btrim(u.prenom) END;
$function$;
