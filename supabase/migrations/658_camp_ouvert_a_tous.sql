-- WHY: le système d'essai du Campement saute (Uriel, 21/12 : « on l'ouvre à tous », « le système
--      d'essai saute complètement »). _essai_du_camp gardait le camp à l'équipe et aux testeurs
--      (mig 621) ; toutes les fonctions du camp la consultent (vie_du_camp, reagir_au_fait, quêtes,
--      Panthéon, canal_du_camp…). Elle répond désormais « oui » à tout compte connecté.
--      Le nom et la table testeurs_du_camp restent le temps de les purger (docs/v2/purge-back.md).
-- SCHEMA CHECKED (21/12) : définition live = admin OU ligne dans testeurs_du_camp ; users.id text.

CREATE OR REPLACE FUNCTION public._essai_du_camp(p_user text)
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  SELECT EXISTS (SELECT 1 FROM users u WHERE u.id = p_user);
$function$;
