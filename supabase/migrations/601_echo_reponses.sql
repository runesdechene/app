-- WHY: Écho, le module e-mail du Hub, reçoit les réponses aux lettres (Resend « Receiving » → webhook) et les
--      range : une réponse, une absence (réponse automatique), un désabonnement par e-mail. Une table à elle,
--      sans politique de lecture : seul le webhook (rôle service) y écrit, l'équipe lit et marque par les RPC.
--      Écho porte aussi ses messages automatiques (echo_messages) ; « première réponse » naît ÉTEINT : rien ne
--      part tant qu'Uriel ne l'allume pas.

CREATE TABLE public.echo_reponses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  resend_id text NOT NULL UNIQUE,
  user_id varchar REFERENCES public.users(id) ON DELETE SET NULL,
  missive_id bigint REFERENCES public.missives(id) ON DELETE SET NULL,
  de text NOT NULL,
  nom text,
  objet text NOT NULL DEFAULT '',
  texte text NOT NULL DEFAULT '',
  genre text NOT NULL CHECK (genre IN ('reponse', 'absence', 'desabonnement')),
  recu_le timestamptz NOT NULL,
  lu boolean NOT NULL DEFAULT false,
  premiere boolean NOT NULL DEFAULT false,
  cree_le timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX echo_reponses_recu_le ON public.echo_reponses (recu_le DESC);
CREATE INDEX echo_reponses_user ON public.echo_reponses (user_id);
ALTER TABLE public.echo_reponses ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.echo_messages (
  cle text PRIMARY KEY,
  actif boolean NOT NULL DEFAULT false,
  objet text NOT NULL,
  texte text NOT NULL,
  modifie_le timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.echo_messages ENABLE ROW LEVEL SECURITY;

INSERT INTO public.echo_messages (cle, actif, objet, texte) VALUES (
  'premiere_reponse',
  false,
  'Merci pour ta réponse',
  E'Merci pour ta réponse, {prénom}, elle me fait vraiment plaisir.\n\nSi tu as deux minutes, j’aimerais mieux te connaître pour t’écrire des choses qui te parlent :\n\n{questionnaire}\n\nUriel'
);

-- Les réponses à lire, la plus récente en tête. Les absences et désabonnements y sont aussi : l'écran les range.
CREATE FUNCTION public.echo_reponses()
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_resultat jsonb;
BEGIN
  IF NOT _is_admin() THEN PERFORM _refus('Réservé à l’équipe', 'role'); END IF;

  SELECT COALESCE(jsonb_agg(l ORDER BY l.recu_le DESC), '[]'::jsonb)
    INTO v_resultat
    FROM (
      SELECT jsonb_build_object(
               'id', r.id,
               'de', r.de,
               'nom', COALESCE(NULLIF(trim(u.first_name), ''), r.nom),
               'objet', r.objet,
               'texte', r.texte,
               'genre', r.genre,
               'recu_le', r.recu_le,
               'lu', r.lu,
               'premiere', r.premiere,
               'abonne', COALESCE(u.accord_nouvelles, false),
               'lettre', mi.objet
             ) AS l, r.recu_le
        FROM echo_reponses r
        LEFT JOIN users u ON u.id = r.user_id
        LEFT JOIN missives mi ON mi.id = r.missive_id
       ORDER BY r.recu_le DESC
       LIMIT 300
    ) t;

  RETURN v_resultat;
END;
$function$;

CREATE FUNCTION public.echo_marquer_reponse(p_id uuid, p_lu boolean)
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

CREATE FUNCTION public.echo_message(p_cle text)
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

CREATE FUNCTION public.echo_enregistrer_message(p_cle text, p_actif boolean, p_objet text, p_texte text)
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

REVOKE ALL ON FUNCTION public.echo_reponses() FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.echo_marquer_reponse(uuid, boolean) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.echo_message(text) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.echo_enregistrer_message(text, boolean, text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.echo_reponses() TO authenticated;
GRANT EXECUTE ON FUNCTION public.echo_marquer_reponse(uuid, boolean) TO authenticated;
GRANT EXECUTE ON FUNCTION public.echo_message(text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.echo_enregistrer_message(text, boolean, text, text) TO authenticated;
