-- WHY: la signature de Runes de Chêne, ajoutée sous chaque réponse envoyée depuis Écho (nom, rôle, logo, site, Instagram).
--      Une seule ligne (id toujours vrai). Sans politique : la fonction Netlify (rôle service) la lit à l'envoi, l'équipe
--      la lit et la règle par echo_signature() / echo_enregistrer_signature(). Elle naît ÉTEINTE : rien ne change tant
--      qu'on ne l'a pas allumée.

CREATE TABLE public.echo_signature (
  id boolean PRIMARY KEY DEFAULT true CHECK (id),
  actif boolean NOT NULL DEFAULT false,
  nom text NOT NULL DEFAULT '',
  role text NOT NULL DEFAULT '',
  logo text NOT NULL DEFAULT '',
  site text NOT NULL DEFAULT '',
  instagram text NOT NULL DEFAULT '',
  modifie_le timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.echo_signature ENABLE ROW LEVEL SECURITY;

INSERT INTO public.echo_signature (nom, role, site) VALUES ('Uriel', 'Fondateur de Runes de Chêne', 'runesdechene.com');

CREATE FUNCTION public.echo_signature()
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

CREATE FUNCTION public.echo_enregistrer_signature(p_actif boolean, p_nom text, p_role text, p_logo text, p_site text, p_instagram text)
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
         site = btrim(p_site), instagram = btrim(p_instagram), modifie_le = now();
END;
$function$;

REVOKE ALL ON FUNCTION public.echo_signature() FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.echo_enregistrer_signature(boolean, text, text, text, text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.echo_signature() TO authenticated;
GRANT EXECUTE ON FUNCTION public.echo_enregistrer_signature(boolean, text, text, text, text, text) TO authenticated;
