-- WHY: la bulle du tchat du feu porte la pastille des non-lus, comme l'onglet Messages (Uriel, 15/12) :
-- un chiffre rouge si on m'a mentionné, sinon un point si le camp a parlé depuis mon dernier passage
-- au tchat. Le Registre n'a qu'un « lu jusqu'ici » pour tous ses canaux (`registre_lu`, mig 394) :
-- ouvrir le tchat du camp éteindrait le point des Messages. Le tchat du camp a donc le sien.
-- SCHEMA CHECKED (2026-12-15) :
--   chat_messages (id bigint, channel varchar, user_id varchar, retire_le timestamptz) — information_schema
--   chat_mentions (message_id bigint, user_id varchar) — information_schema
--   registre_lu (user_id varchar, lu_jusqua bigint NOT NULL, maj timestamptz NOT NULL) — modèle suivi
--   _au_canal_du_camp(text) — live (mig 621 : l'équipe et les testeurs du camp)

CREATE TABLE public.tchat_du_camp_lu (
  user_id varchar PRIMARY KEY,
  lu_jusqua bigint NOT NULL,
  maj timestamptz NOT NULL DEFAULT now()
);

-- Lue et écrite seulement par les deux fonctions ci-dessous.
ALTER TABLE public.tchat_du_camp_lu ENABLE ROW LEVEL SECURITY;

-- Depuis mon dernier passage au tchat : les messages des autres (au plus 100), et ceux qui me
-- mentionnent. Jamais passé : tout le canal est nouveau.
CREATE FUNCTION public.tchat_du_camp_non_lus()
 RETURNS json
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  WITH moi AS (
    SELECT (auth.uid())::text AS id,
           COALESCE((SELECT l.lu_jusqua FROM tchat_du_camp_lu l
                     WHERE l.user_id = (auth.uid())::text), 0) AS lu
  )
  SELECT json_build_object(
    'messages', (
      SELECT count(*)::int FROM (
        SELECT 1 FROM chat_messages m, moi
        WHERE m.channel = 'campement' AND m.id > moi.lu AND m.retire_le IS NULL
          AND m.user_id IS DISTINCT FROM moi.id
        LIMIT 100) x),
    'mentions', (
      SELECT count(*)::int
      FROM chat_mentions cm JOIN chat_messages m ON m.id = cm.message_id, moi
      WHERE cm.user_id = moi.id AND m.channel = 'campement' AND m.id > moi.lu
        AND m.retire_le IS NULL))
  FROM moi
  WHERE moi.id IS NOT NULL AND public._au_canal_du_camp(moi.id);
$function$;

-- Le tchat ouvert est lu : jusqu'au dernier message du canal.
CREATE FUNCTION public.marquer_tchat_du_camp_lu()
 RETURNS void
 LANGUAGE sql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  INSERT INTO tchat_du_camp_lu (user_id, lu_jusqua, maj)
  SELECT (auth.uid())::text,
         COALESCE((SELECT max(id) FROM chat_messages WHERE channel = 'campement'), 0),
         now()
  WHERE auth.uid() IS NOT NULL AND public._au_canal_du_camp((auth.uid())::text)
  ON CONFLICT (user_id) DO UPDATE SET lu_jusqua = EXCLUDED.lu_jusqua, maj = now();
$function$;

REVOKE ALL ON FUNCTION public.tchat_du_camp_non_lus() FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.marquer_tchat_du_camp_lu() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.tchat_du_camp_non_lus() TO authenticated;
GRANT EXECUTE ON FUNCTION public.marquer_tchat_du_camp_lu() TO authenticated;
