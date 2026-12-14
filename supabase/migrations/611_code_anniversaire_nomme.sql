-- WHY: dans l'e-mail, le code s'écrit « {Code Anniversaire} » (Uriel, 14/12/2026) : un nom qui se lit, et qui
--      laisse leur nom aux codes à venir. Seule la clé que rend echo_valeurs change.
-- SCHEMA CHECKED (14/12/2026, live) : echo_valeurs(varchar[]) de la 610, recopiée entière.

CREATE OR REPLACE FUNCTION public.echo_valeurs(p_personnes character varying[])
 RETURNS TABLE(personne character varying, valeurs jsonb)
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  SELECT DISTINCT ON (c.user_id) c.user_id, jsonb_build_object('Code Anniversaire', c.code)
    FROM codes_anniversaire c
   WHERE c.user_id = ANY (p_personnes) AND c.cree_le > now() - interval '30 days'
   ORDER BY c.user_id, c.cree_le DESC;
$function$;
