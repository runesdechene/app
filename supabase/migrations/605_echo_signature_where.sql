-- WHY: la base refuse un UPDATE sans WHERE (« UPDATE requires a WHERE clause ») : l'enregistrement de la signature
--      (mig 604) visait sa ligne unique sans la nommer. On la nomme (id est toujours vrai).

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
