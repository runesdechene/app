-- WHY: Uriel (17/12) : une réponse à un mot du coin du feu, au Registre, montre l'émotion que son
-- auteur a mise sur ce mot ; s'il la change ou l'ajoute après, la citation suit. Rien n'est stocké :
-- registre() la lit dans reactions_mots (auteur du mot, qui = auteur de la réponse, même mot).
-- Un message sans citation garde cite = null (null || jsonb reste null).
-- SCHEMA CHECKED (2026-12-17, live) : registre() = celle de la migration 630 ; reactions_mots(auteur,
-- qui, mot_le, emotion), clé (auteur, qui) ; chat_messages.cite = { auteur, nom, texte, voix, mot_le }.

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
      -- 630 : qui a réagi au message et son émotion (une par personne, du premier au dernier) ;
      -- combien de chaque émotion, et la mienne.
      'reactions', COALESCE((
        SELECT json_agg(json_build_object('id', v.id, 'nom', user_public_name(v.id, v.display_name, v.first_name), 'avatar', v.avatar_url,
                                          'emotion', s.emotion)
                        ORDER BY s.created_at)
        FROM saluts s JOIN users v ON v.id = s.user_id
        WHERE s.evenement = 'message:' || m.id), '[]'::json),
      'emotions', _compte_emotions(ARRAY(SELECT s.emotion FROM saluts s WHERE s.evenement = 'message:' || m.id)),
      'mienne', (SELECT s.emotion FROM saluts s WHERE s.evenement = 'message:' || m.id AND s.user_id = (auth.uid())::text),
      -- 629 : le mot du coin du feu auquel il répond. 632 : et l'émotion que son auteur y a mise,
      -- lue à chaque fois : changée ou ajoutée après coup, elle suit.
      'cite', m.cite || jsonb_build_object('emotion', (
        SELECT r.emotion FROM reactions_mots r
        WHERE r.auteur = m.cite->>'auteur' AND r.qui = m.user_id
          AND r.mot_le = (m.cite->>'mot_le')::timestamptz)))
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
