-- WHY: Écho répond aux réponses (le bouton « Envoyer » de l'accueil et de l'écran Réponses). Chaque réponse envoyée
--      est gardée, pour que la conversation se relise en entier. Une table à elle, sans politique : seule la
--      fonction Netlify (rôle service) y écrit ; l'équipe la lit par echo_reponses(), qui rend maintenant « envoyees ».

CREATE TABLE public.echo_envois_reponses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  reponse_id uuid NOT NULL REFERENCES public.echo_reponses(id) ON DELETE CASCADE,
  texte text NOT NULL,
  resend_id text NOT NULL UNIQUE,
  envoye_le timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX echo_envois_reponses_reponse ON public.echo_envois_reponses (reponse_id, envoye_le);
ALTER TABLE public.echo_envois_reponses ENABLE ROW LEVEL SECURITY;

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
               'nom', COALESCE(NULLIF(trim(u.first_name), ''), r.nom),
               'objet', r.objet,
               'texte', r.texte,
               'genre', r.genre,
               'recu_le', r.recu_le,
               'lu', r.lu,
               'premiere', r.premiere,
               'abonne', COALESCE(u.accord_nouvelles, false),
               'lettre', mi.objet,
               'envoyees', COALESCE((
                 SELECT jsonb_agg(jsonb_build_object('texte', e.texte, 'envoye_le', e.envoye_le) ORDER BY e.envoye_le)
                   FROM echo_envois_reponses e WHERE e.reponse_id = r.id
               ), '[]'::jsonb)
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
