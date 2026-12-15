-- WHY: Uriel (15/12) : « TOUT le campement doit être en temps réel ». Les tables du camp n'ont
-- pas de règle de lecture (tout passe par `le_camp` et `campement`, qui vérifient l'accès) : les
-- ouvrir à Realtime exposerait les mots à tout compte. À la place, chaque changement diffuse un
-- signal vide sur le sujet public `campement` ; l'appli relit alors le camp par ses fonctions.
-- La présence (`au_feu`) s'écrit à chaque lecture : elle ne signale qu'une arrivée (absent depuis
-- 5 minutes, le seuil « en ligne » de `le_camp`), sinon chaque lecture relancerait les autres.
-- SCHEMA CHECKED (2026-12-15) :
--   au_feu (user_id varchar, vu_a timestamptz) — information_schema ; écrite par `passer_au_feu`
--   tables lues par `le_camp` / `campement` : mots_au_camp, reactions_mots, chopes, chopes_faits,
--   recits, votes, sondages — pg_get_functiondef ; aucune dans supabase_realtime, aucune règle SELECT
--   realtime.send(payload jsonb, event text, topic text, private boolean) — pg_proc

CREATE OR REPLACE FUNCTION public._signaler_campement()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
BEGIN
  BEGIN
    PERFORM realtime.send('{}'::jsonb, 'bouge', 'campement', false);
  EXCEPTION WHEN OTHERS THEN
    -- Un signal perdu ne doit jamais faire échouer le geste (poser un mot, réagir, voter).
    RAISE WARNING 'campement en direct : %', SQLERRM;
  END;
  RETURN NULL;
END;
$function$;

REVOKE ALL ON FUNCTION public._signaler_campement() FROM PUBLIC, anon, authenticated;

CREATE TRIGGER campement_en_direct AFTER INSERT OR UPDATE OR DELETE ON public.mots_au_camp
  FOR EACH STATEMENT EXECUTE FUNCTION public._signaler_campement();
CREATE TRIGGER campement_en_direct AFTER INSERT OR UPDATE OR DELETE ON public.reactions_mots
  FOR EACH STATEMENT EXECUTE FUNCTION public._signaler_campement();
CREATE TRIGGER campement_en_direct AFTER INSERT OR UPDATE OR DELETE ON public.chopes
  FOR EACH STATEMENT EXECUTE FUNCTION public._signaler_campement();
CREATE TRIGGER campement_en_direct AFTER INSERT OR UPDATE OR DELETE ON public.chopes_faits
  FOR EACH STATEMENT EXECUTE FUNCTION public._signaler_campement();
CREATE TRIGGER campement_en_direct AFTER INSERT OR UPDATE OR DELETE ON public.recits
  FOR EACH STATEMENT EXECUTE FUNCTION public._signaler_campement();
CREATE TRIGGER campement_en_direct AFTER INSERT OR UPDATE OR DELETE ON public.votes
  FOR EACH STATEMENT EXECUTE FUNCTION public._signaler_campement();
CREATE TRIGGER campement_en_direct AFTER INSERT OR UPDATE OR DELETE ON public.sondages
  FOR EACH STATEMENT EXECUTE FUNCTION public._signaler_campement();

CREATE TRIGGER campement_arrivee AFTER INSERT ON public.au_feu
  FOR EACH ROW EXECUTE FUNCTION public._signaler_campement();
CREATE TRIGGER campement_retour AFTER UPDATE ON public.au_feu
  FOR EACH ROW WHEN (OLD.vu_a < now() - interval '5 minutes')
  EXECUTE FUNCTION public._signaler_campement();
