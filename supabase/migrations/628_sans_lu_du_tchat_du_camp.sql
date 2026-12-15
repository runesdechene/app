-- WHY: un seul tchat dans l'appli (Uriel, 15/12) : la bulle du Campement ouvre le Registre et porte
-- ses non-lus (`registre_non_lus`). Le « lu » à part du tchat du camp (mig 627) ne sert plus depuis la
-- 1.72.0. Vérifié à la main le 15/12 : aucun appel dans apps/ ni supabase/functions, aucune autre
-- fonction qui le lit (pg_proc.prosrc), une seule ligne dans la table (un essai).

DROP FUNCTION IF EXISTS public.tchat_du_camp_non_lus();
DROP FUNCTION IF EXISTS public.marquer_tchat_du_camp_lu();
DROP TABLE IF EXISTS public.tchat_du_camp_lu;
