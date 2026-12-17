-- WHY: au camp, chaque canal a sa bulle (17/12) ; Uriel veut sa pastille de non-lus sur chacune.
--      Le repère « lu jusqu'ici » (394) valait pour tout le Registre : ouvrir un canal marquait tous
--      les autres lus. Il devient un repère par canal ; l'ancien reste le point de départ d'un canal
--      jamais ouvert.
--   registre_non_lus : part de la définition live (620), ajoute `canaux` ({canal: n}) ; les canaux de
--     Compagnie n'y comptent plus (ils n'ont plus de canal dans l'appli depuis le 16/12).
--   marquer_registre_lu(p_canal) : nouvelle ; l'ancienne, sans argument, reste pour les appareils pas
--     encore à jour (purge : docs/v2/purge-back.md).
-- SCHEMA CHECKED (17/12/2026, information_schema) : chat_messages.id bigint, .channel varchar,
--   .user_id varchar, .retire_le timestamptz ; chat_mentions.message_id bigint, .user_id varchar ;
--   users.id varchar ; registre_lu (394) : user_id, lu_jusqua, maj ; registre_lu_canal n'existe pas.

CREATE TABLE IF NOT EXISTS public.registre_lu_canal (
  user_id varchar NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  canal text NOT NULL CHECK (canal IN ('general', 'bugs', 'campement')),
  lu_jusqua bigint NOT NULL,
  maj timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, canal)
);
ALTER TABLE public.registre_lu_canal ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.registre_lu_canal FROM PUBLIC, anon, authenticated;

-- J'ai lu ce canal jusqu'à son dernier message. Mon tout premier passage pose aussi le repère commun :
-- les autres canaux comptent leurs non-lus à partir de là.
CREATE OR REPLACE FUNCTION public.marquer_registre_lu(p_canal text)
 RETURNS void
 LANGUAGE sql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  INSERT INTO registre_lu_canal (user_id, canal, lu_jusqua, maj)
  SELECT (auth.uid())::text, p_canal,
         COALESCE((SELECT max(id) FROM chat_messages WHERE channel = p_canal), 0),
         now()
  WHERE auth.uid() IS NOT NULL
    AND (p_canal IN ('general', 'bugs')
         OR (p_canal = 'campement' AND public._au_canal_du_camp((auth.uid())::text)))
  ON CONFLICT (user_id, canal) DO UPDATE SET lu_jusqua = EXCLUDED.lu_jusqua, maj = now();

  INSERT INTO registre_lu (user_id, lu_jusqua, maj)
  SELECT (auth.uid())::text,
         COALESCE((SELECT max(id) FROM chat_messages
                   WHERE channel IN ('general', 'bugs', 'campement')), 0),
         now()
  WHERE auth.uid() IS NOT NULL
  ON CONFLICT (user_id) DO NOTHING;
$function$;

REVOKE EXECUTE ON FUNCTION public.marquer_registre_lu(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.marquer_registre_lu(text) TO authenticated;

-- Ce qui m'attend, canal par canal (plafonné à 99) : les messages des autres depuis mon repère du
-- canal, ou le repère commun s'il n'a jamais été ouvert ; et les messages qui me mentionnent.
CREATE OR REPLACE FUNCTION public.registre_non_lus()
 RETURNS json
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  WITH moi AS (
    SELECT (auth.uid())::text AS id,
           (SELECT r.lu_jusqua FROM registre_lu r WHERE r.user_id = (auth.uid())::text) AS lu
  ),
  canaux AS (
    SELECT c.canal, COALESCE(l.lu_jusqua, moi.lu) AS lu
    FROM moi
    CROSS JOIN unnest(ARRAY['general', 'bugs', 'campement']) AS c(canal)
    LEFT JOIN registre_lu_canal l ON l.user_id = moi.id AND l.canal = c.canal
    WHERE c.canal <> 'campement' OR public._au_canal_du_camp(moi.id)
  ),
  comptes AS (
    SELECT c.canal,
           (SELECT count(*)::int FROM (
              SELECT 1 FROM chat_messages m
              WHERE m.channel = c.canal AND m.id > c.lu AND m.retire_le IS NULL
                AND m.user_id IS DISTINCT FROM moi.id
              LIMIT 99) x) AS n
    FROM canaux c, moi
    WHERE c.lu IS NOT NULL
  )
  SELECT json_build_object(
    'messages', (SELECT COALESCE(sum(n), 0)::int FROM comptes),
    'canaux', (SELECT COALESCE(json_object_agg(canal, n), '{}'::json) FROM comptes),
    'mentions', (
      SELECT count(*)::int
      FROM chat_mentions cm
      JOIN chat_messages m ON m.id = cm.message_id
      JOIN canaux c ON c.canal = m.channel
      WHERE cm.user_id = moi.id AND m.id > COALESCE(c.lu, 0)))
  FROM moi
  WHERE moi.id IS NOT NULL;
$function$;
