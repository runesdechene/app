-- WHY: depuis l'ouverture du camp à tous (mig 658), un compte sans Fragment voyait le camp vide :
--      l'appli passe au feu avant de lire le camp (fetchCamp), et passer_au_feu() exigeait encore un
--      Fragment (_au_camp, mig 616). L'appel échouait, la lecture s'arrêtait : ni nouvelles, ni
--      activité, ni Autour du feu (Uriel, 23/12). Passer au feu demande désormais d'être connecté,
--      comme lire le camp ; « Autour du feu » montrait déjà tout le monde (vie_du_camp lit aussi
--      users.last_login_at).
-- SCHEMA CHECKED (23/12) : définition live copiée (pg_get_functiondef), seule la garde change.

CREATE OR REPLACE FUNCTION public.passer_au_feu()
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_moi text := (auth.uid())::text;
BEGIN
  IF v_moi IS NULL THEN
    RAISE EXCEPTION 'Connexion requise' USING ERRCODE = '42501';
  END IF;
  INSERT INTO au_feu (user_id) VALUES (v_moi)
  ON CONFLICT (user_id) DO UPDATE SET vu_a = now();
END;
$function$;
