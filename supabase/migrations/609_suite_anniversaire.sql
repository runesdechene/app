-- WHY: la suite « Anniversaire » : chaque matin, le Hub inscrit dans Écho ceux dont c'est l'anniversaire
--      (portraits.anniv_jour, anniv_mois, mig 555-556). Écho ne sait pas ce qu'est un anniversaire : il reçoit
--      une inscription et envoie (Écho 1.2.0, mig 608 : une suite qui revient, ici après 300 jours).
--      La suite naît en pause : rien ne part avant qu'Uriel ait écrit l'e-mail et allumé la suite. En pause,
--      _inscrire n'inscrit personne. Elle exige l'accord aux nouvelles.
--      Un 29 février s'inscrit le 28 les années qui n'en ont pas.
-- SCHEMA CHECKED (14/12/2026) : suites.cle CHECK (bienvenue, stand, apres_achat) (548) ;
--   portraits(user_id varchar, anniv_jour smallint, anniv_mois smallint) (555) ; _inscrire(text, varchar) (608).

ALTER TABLE public.suites DROP CONSTRAINT IF EXISTS suites_cle_check;
ALTER TABLE public.suites ADD CONSTRAINT suites_cle_check
  CHECK (cle IN ('bienvenue', 'stand', 'apres_achat', 'anniversaire'));

INSERT INTO public.suites (cle, nom, exige_accord, revient_apres)
VALUES ('anniversaire', 'Anniversaire', true, 300)
ON CONFLICT DO NOTHING;

CREATE OR REPLACE FUNCTION public._inscrire_anniversaires()
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_jour date := (now() AT TIME ZONE 'Europe/Paris')::date;
  v_user varchar;
BEGIN
  FOR v_user IN
    SELECT p.user_id FROM portraits p
     WHERE p.anniv_mois = extract(month FROM v_jour)
       AND (p.anniv_jour = extract(day FROM v_jour)
         -- Le 28 février d'une année sans 29 : ceux du 29.
         OR (p.anniv_mois = 2 AND p.anniv_jour = 29 AND extract(day FROM v_jour) = 28
             AND extract(day FROM v_jour + 1) = 1))
  LOOP
    PERFORM _inscrire('anniversaire', v_user);
  END LOOP;
END;
$function$;

REVOKE ALL ON FUNCTION public._inscrire_anniversaires() FROM PUBLIC, anon, authenticated;

-- 6 h UTC, 7 ou 8 h à Paris : l'e-mail part une heure plus tard (la marge de _inscrire), par le réveil d'Écho.
SELECT cron.schedule('anniversaires', '0 6 * * *', $$SELECT public._inscrire_anniversaires()$$);
