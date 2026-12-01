-- WHY: faire le ménage depuis la fiche d'un compte, Hub et Shopify ensemble (Uriel, 01/12/2026). Ne sert
--      qu'aux comptes sans rien à garder : la suppression d'une fiche efface en cascade ses lieux et son
--      contenu. Appelées par la fonction Netlify compte-supprimer (qui vérifie l'admin et supprime d'abord
--      chez Shopify) : réservées à service_role. La « suppression de mon compte » de l'appli (mig 590), qui
--      anonymise, ne change pas.

CREATE FUNCTION public.bilan_suppression_compte(p_id text)
 RETURNS jsonb
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  SELECT jsonb_build_object(
    'shopify', u.shopify_customer_id,
    'connexion', EXISTS (SELECT 1 FROM auth.users a WHERE lower(a.email) = lower(u.email_address)),
    -- Chaque raison de garder le compte ; une liste vide l'autorise.
    'bloque', to_jsonb(array_remove(ARRAY[
      CASE WHEN u.role <> 'user' THEN 'un rôle dans l’équipe' END,
      CASE WHEN EXISTS (SELECT 1 FROM user_fragments x WHERE x.user_id = u.id) THEN 'des Fragments' END,
      CASE WHEN EXISTS (SELECT 1 FROM purchase_log x WHERE x.user_id = u.id OR lower(x.email) = lower(u.email_address)) THEN 'des achats' END,
      CASE WHEN EXISTS (SELECT 1 FROM places x WHERE x.author_id = u.id)
             OR EXISTS (SELECT 1 FROM place_contributions x WHERE x.user_id = u.id)
             OR EXISTS (SELECT 1 FROM versions_lieu x WHERE x.auteur = u.id) THEN 'des lieux ou des contributions' END,
      CASE WHEN EXISTS (SELECT 1 FROM reviews x WHERE x.user_id = u.id)
             OR EXISTS (SELECT 1 FROM place_ratings x WHERE x.user_id = u.id) THEN 'des avis' END,
      CASE WHEN EXISTS (SELECT 1 FROM image_media x WHERE x.user_id = u.id)
             OR EXISTS (SELECT 1 FROM hub_photo_submissions x WHERE x.user_id = u.id OR x.moderated_by = u.id)
             OR EXISTS (SELECT 1 FROM hub_community_photos x WHERE x.user_id = u.id OR x.moderated_by = u.id) THEN 'des photos' END,
      CASE WHEN EXISTS (SELECT 1 FROM chat_messages x WHERE x.user_id = u.id)
             OR EXISTS (SELECT 1 FROM announcement_comments x WHERE x.user_id = u.id)
             OR EXISTS (SELECT 1 FROM company_messages x WHERE x.user_id = u.id)
             OR EXISTS (SELECT 1 FROM voyage_messages x WHERE x.user_id = u.id)
             OR EXISTS (SELECT 1 FROM mission_messages x WHERE x.user_id = u.id)
             OR EXISTS (SELECT 1 FROM mots_mise_a_jour x WHERE x.user_id = u.id) THEN 'des messages' END,
      CASE WHEN EXISTS (SELECT 1 FROM voyages x WHERE x.chief_user_id = u.id)
             OR EXISTS (SELECT 1 FROM voyage_reports x WHERE x.user_id = u.id)
             OR EXISTS (SELECT 1 FROM companies x WHERE x.founder_user_id = u.id)
             OR EXISTS (SELECT 1 FROM faction_members x WHERE x.user_id = u.id)
             OR EXISTS (SELECT 1 FROM company_members x WHERE x.user_id = u.id) THEN 'une Compagnie ou un voyage' END
    ], NULL)))
  FROM users u
  WHERE u.id = p_id;
$function$;

CREATE FUNCTION public.supprimer_compte_du_hub(p_id text)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_email text;
  v_lien record;
BEGIN
  SELECT email_address INTO v_email FROM users WHERE id = p_id FOR UPDATE;
  IF NOT FOUND THEN PERFORM _refus('Compte introuvable', 'compte'); END IF;
  IF jsonb_array_length(bilan_suppression_compte(p_id) -> 'bloque') > 0 THEN
    PERFORM _refus('Ce compte a quelque chose à garder', 'protege');
  END IF;
  -- Les liens qui bloquent (ni cascade, ni mise à vide) : notifications, journal… retirés d'abord.
  FOR v_lien IN
    SELECT c.conrelid::regclass::text AS t, a.attname AS col
      FROM pg_constraint c JOIN pg_attribute a ON a.attrelid = c.conrelid AND a.attnum = c.conkey[1]
     WHERE c.confrelid = 'public.users'::regclass AND c.contype = 'f' AND c.confdeltype IN ('a', 'r')
       AND a.attname <> 'moderated_by'
  LOOP
    EXECUTE format('DELETE FROM %s WHERE %I = $1', v_lien.t, v_lien.col) USING p_id;
  END LOOP;
  DELETE FROM users WHERE id = p_id;
  DELETE FROM auth.users WHERE lower(email) = lower(v_email);
END;
$function$;

REVOKE ALL ON FUNCTION public.bilan_suppression_compte(text), public.supprimer_compte_du_hub(text)
  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.bilan_suppression_compte(text), public.supprimer_compte_du_hub(text)
  TO service_role;
