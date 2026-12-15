-- WHY: le Campement a son canal dans les Messages (maquette PC du 14/12 : le tiroir des Messages
-- s'ouvre sur lui quand on arrive au camp). Il se lit et s'écrit comme le général, mais seulement par
-- ceux du camp : pendant l'essai, l'équipe, comme campement() et le_camp() (mig 615).
--
-- SCHEMA CHECKED (2026-12-16, définitions live par pg_get_functiondef) :
--   chat_messages.channel   : varchar, aucune contrainte de valeur (seules content, faction_id, user_id)
--   users.role              : varchar ('admin' pour l'équipe, lu par _is_admin)
--   registre, ecrire_au_registre, registre_non_lus, aimer_message, marquer_registre_lu : copiées
--   entières, seule la condition de canal change. modifier_message et retirer_message ne regardent
--   que l'auteur : inchangées.
--
-- Pas de politique RLS pour ce canal : le Registre le lit par registre() ; le temps réel ne le pousse
-- donc pas (shortcut: le Registre se relit chaque minute ; une politique le jour où ça manque).

-- Qui est au canal du Campement. Pendant l'essai : l'équipe seulement. À l'ouverture aux Porteurs :
-- public._est_porteur(p_user) OR <la même ligne admin>, comme _au_camp.
CREATE OR REPLACE FUNCTION public._au_canal_du_camp(p_user text)
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  SELECT EXISTS (SELECT 1 FROM users u WHERE u.id = p_user AND u.role::text = 'admin');
$function$;

REVOKE EXECUTE ON FUNCTION public._au_canal_du_camp(text) FROM PUBLIC, anon, authenticated;

-- L'appli montre la gélule et le choix du canal à qui y a sa place.
CREATE OR REPLACE FUNCTION public.canal_du_camp()
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  SELECT public._au_canal_du_camp((auth.uid())::text);
$function$;

REVOKE EXECUTE ON FUNCTION public.canal_du_camp() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.canal_du_camp() TO authenticated;

CREATE OR REPLACE FUNCTION public.registre(p_canaux text[] DEFAULT ARRAY['general'::text, 'bugs'::text], p_limite integer DEFAULT 80)
 RETURNS json
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  SELECT COALESCE(json_agg(json_build_object(
      'id', m.id,
      'canal', m.channel,
      -- 422 : le nom et la couleur d'un canal de Compagnie.
      'canalNom', (SELECT f.title FROM factions f WHERE f.id = m.channel),
      'canalCouleur', (SELECT f.color FROM factions f WHERE f.id = m.channel),
      'texte', m.content,
      'quand', m.created_at,
      -- 502 : modifié (dans ses 15 minutes), ou retiré (le texte est alors NULL).
      'modifie', m.modifie_le IS NOT NULL,
      'retire', m.retire_le IS NOT NULL,
      'auteur', json_build_object('id', u.id, 'nom', user_public_name(u.id, u.display_name, u.first_name), 'avatar', u.avatar_url),
      'moi', m.user_id = (auth.uid())::text,
      'mentions', COALESCE((
        SELECT json_agg(json_build_object('id', v.id, 'nom', user_public_name(v.id, v.display_name, v.first_name)))
        FROM chat_mentions cm JOIN users v ON v.id = cm.user_id
        WHERE cm.message_id = m.id), '[]'::json),
      'mentionneMoi', EXISTS (SELECT 1 FROM chat_mentions cm WHERE cm.message_id = m.id AND cm.user_id = (auth.uid())::text),
      -- 410 : qui a aimé le message (un cœur par personne, du premier au dernier), et si j'en suis.
      'coeurs', COALESCE((
        SELECT json_agg(json_build_object('id', v.id, 'nom', user_public_name(v.id, v.display_name, v.first_name), 'avatar', v.avatar_url)
                        ORDER BY s.created_at)
        FROM saluts s JOIN users v ON v.id = s.user_id
        WHERE s.evenement = 'message:' || m.id), '[]'::json),
      'aime', EXISTS (SELECT 1 FROM saluts s WHERE s.evenement = 'message:' || m.id AND s.user_id = (auth.uid())::text))
    ORDER BY m.created_at, m.id), '[]'::json)
  FROM (
    SELECT * FROM chat_messages c
    WHERE c.channel = ANY (p_canaux)
      -- 422 : les canaux de mes Compagnies aussi.
      -- 620 : le canal du Campement, pour ceux du camp.
      AND (c.channel IN ('general', 'bugs')
           OR (c.channel = 'campement' AND public._au_canal_du_camp((auth.uid())::text))
           OR c.channel = ANY (COALESCE((SELECT array_agg(m.faction_id::text) FROM faction_members m JOIN factions f ON f.id = m.faction_id WHERE m.user_id = (auth.uid())::text AND NOT f.retired), '{}')))
    ORDER BY c.created_at DESC, c.id DESC
    LIMIT least(greatest(p_limite, 1), 200)
  ) m
  JOIN users u ON u.id = m.user_id
  WHERE auth.uid() IS NOT NULL;
$function$;

CREATE OR REPLACE FUNCTION public.ecrire_au_registre(p_canal text, p_texte text, p_mentions text[] DEFAULT '{}'::text[])
 RETURNS json
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_moi text := (auth.uid())::text;
  v_texte text := btrim(p_texte);
  v_nom text;
  v_id bigint;
BEGIN
  IF v_moi IS NULL THEN
    RAISE EXCEPTION 'Connexion requise' USING ERRCODE = '42501';
  END IF;
  -- 422 : une Compagnie dont je suis membre est un canal aussi. 620 : le Campement, pour ceux du camp.
  IF p_canal NOT IN ('general', 'bugs')
     AND NOT (p_canal = 'campement' AND public._au_canal_du_camp(v_moi))
     AND public._role_compagnie(p_canal, v_moi) IS NULL THEN
    RAISE EXCEPTION 'Canal inconnu' USING ERRCODE = '22023';
  END IF;
  IF v_texte IS NULL OR char_length(v_texte) = 0 OR char_length(v_texte) > 500 THEN
    RAISE EXCEPTION 'Message vide ou trop long' USING ERRCODE = '22023';
  END IF;
  SELECT user_public_name(u.id, u.display_name, u.first_name) INTO v_nom FROM users u WHERE u.id = v_moi;
  INSERT INTO chat_messages (channel, user_id, user_name, content)
  VALUES (p_canal, v_moi, COALESCE(v_nom, 'Explorateur'), v_texte)
  RETURNING id INTO v_id;

  -- Les mentions : un compte qui existe, dont « @Nom » est bien dans le texte, pas soi-même.
  -- 424 : dans le canal d'une Compagnie, un membre seulement (l'extrait part dans sa cloche).
  INSERT INTO chat_mentions (message_id, user_id)
  SELECT DISTINCT v_id, u.id
  FROM unnest(COALESCE(p_mentions, '{}')) AS m(id)
  JOIN users u ON u.id = m.id
  WHERE u.id <> v_moi
    AND position('@' || user_public_name(u.id, u.display_name, u.first_name) IN v_texte) > 0
    AND (p_canal IN ('general', 'bugs')
         OR (p_canal = 'campement' AND public._au_canal_du_camp(u.id))
         OR public._role_compagnie(p_canal, u.id) IS NOT NULL);

  -- Chaque personne mentionnée est prévenue ; un échec ici n'empêche pas le message de partir.
  BEGIN
    PERFORM notify(m.user_id, 'mention', jsonb_build_object(
      'actorId', v_moi, 'actorName', v_nom, 'canal', p_canal, 'messageId', v_id,
      'extrait', left(v_texte, 140)))
    FROM chat_mentions m WHERE m.message_id = v_id;
  EXCEPTION WHEN others THEN
    RAISE WARNING 'ecrire_au_registre : notification des mentions en échec (%)', SQLERRM;
  END;

  RETURN json_build_object('id', v_id);
END;
$function$;

CREATE OR REPLACE FUNCTION public.registre_non_lus()
 RETURNS json
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  WITH moi AS (
    SELECT (auth.uid())::text AS id,
           (SELECT r.lu_jusqua FROM registre_lu r WHERE r.user_id = (auth.uid())::text) AS lu
  )
  SELECT json_build_object(
    'messages', (
      SELECT count(*)::int FROM (
        SELECT 1 FROM chat_messages m, moi
        WHERE moi.lu IS NOT NULL AND m.id > moi.lu AND m.retire_le IS NULL
          AND (m.channel IN ('general', 'bugs')
               OR (m.channel = 'campement' AND public._au_canal_du_camp(moi.id))
               OR public._role_compagnie(m.channel, moi.id) IS NOT NULL)
          AND m.user_id IS DISTINCT FROM moi.id
        LIMIT 100) x),
    'mentions', (
      SELECT count(*)::int
      FROM chat_mentions cm JOIN chat_messages m ON m.id = cm.message_id, moi
      WHERE cm.user_id = moi.id AND m.id > COALESCE(moi.lu, 0)))
  FROM moi
  WHERE moi.id IS NOT NULL;
$function$;

CREATE OR REPLACE FUNCTION public.aimer_message(p_message bigint, p_aime boolean)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_moi text := (auth.uid())::text;
  v_evenement text := 'message:' || p_message;
  v_auteur varchar;
  v_nom text;
BEGIN
  IF v_moi IS NULL THEN
    RAISE EXCEPTION 'Connexion requise' USING ERRCODE = '42501';
  END IF;
  -- 424 : les canaux des Compagnies dont je suis membre aussi. 502 : un message retiré ne s'aime plus.
  SELECT c.user_id INTO v_auteur FROM chat_messages c
  WHERE c.id = p_message AND c.retire_le IS NULL
    AND (c.channel IN ('general', 'bugs')
         OR (c.channel = 'campement' AND public._au_canal_du_camp(v_moi))
         OR public._role_compagnie(c.channel, v_moi) IS NOT NULL);
  IF v_auteur IS NULL THEN
    RAISE EXCEPTION 'Introuvable' USING ERRCODE = 'P0002';
  END IF;
  IF NOT p_aime THEN
    DELETE FROM saluts WHERE evenement = v_evenement AND user_id = v_moi;
    RETURN;
  END IF;

  INSERT INTO saluts (evenement, user_id, destinataire) VALUES (v_evenement, v_moi, v_auteur)
  ON CONFLICT (evenement, user_id) DO NOTHING;

  -- 412 : son propre message s'aime aussi, mais on ne se prévient pas soi-même.
  IF v_auteur <> v_moi AND NOT EXISTS (SELECT 1 FROM notifications n
                 WHERE n.recipient_id = v_auteur AND n.type = 'salut'
                   AND n.data->>'evenement' = v_evenement AND n.data->>'actorId' = v_moi) THEN
    BEGIN
      SELECT user_public_name(u.id, u.display_name, u.first_name) INTO v_nom FROM users u WHERE u.id = v_moi;
      PERFORM notify(v_auteur, 'salut', jsonb_build_object(
        'actorId', v_moi, 'actorName', v_nom, 'evenement', v_evenement));
    EXCEPTION WHEN others THEN
      RAISE WARNING 'aimer_message : notification en échec (%)', SQLERRM;
    END;
  END IF;
END;
$function$;

CREATE OR REPLACE FUNCTION public.marquer_registre_lu()
 RETURNS void
 LANGUAGE sql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  INSERT INTO registre_lu (user_id, lu_jusqua, maj)
  SELECT (auth.uid())::text,
         COALESCE((SELECT max(id) FROM chat_messages
                   WHERE channel IN ('general', 'bugs')
                      OR (channel = 'campement' AND public._au_canal_du_camp((auth.uid())::text))
                      OR channel IN (SELECT m.faction_id FROM faction_members m
                                     WHERE m.user_id = (auth.uid())::text)), 0),
         now()
  WHERE auth.uid() IS NOT NULL
  ON CONFLICT (user_id) DO UPDATE SET lu_jusqua = EXCLUDED.lu_jusqua, maj = now();
$function$;
