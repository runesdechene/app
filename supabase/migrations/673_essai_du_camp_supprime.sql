-- WHY: le ménage de l'essai du Campement, seconde moitié (Uriel, 23/12/2026). Depuis la 672, plus
--      aucune fonction, règle ni vue n'appelle _essai_du_camp, et testeurs_du_camp n'est plus lue
--      par rien (vérifié en prod le 23/12 : pg_proc, pg_policies, pg_views ; et dans apps/, packages/,
--      scripts/, le dépôt Écho : seuls les types générés la citent).
--      La table a deux lignes (les testeurs de l'essai), qui ne servent plus.

DROP FUNCTION IF EXISTS public._essai_du_camp(text);
DROP TABLE IF EXISTS public.testeurs_du_camp;
