-- WHY: Uriel (17/12), sur l'ordre du coin du feu : un récit « compte, mais comme une note : si une
-- note est plus récente, elle passe au-dessus ». En ligne d'abord, puis la dernière publication
-- (mot ou récit, la plus récente), puis le dernier passage. Corrige la 633 (récit sans poids).
-- SCHEMA CHECKED (2026-12-17, live) : le_camp() = celle de la migration 633.

CREATE OR REPLACE FUNCTION public.le_camp()
 RETURNS json
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_moi text := (auth.uid())::text;
BEGIN
  -- En attendant l'ouverture (mig 615) : l'équipe seule entre.
  -- 621 : l'essai, c'est l'équipe et ses testeurs.
  IF NOT _essai_du_camp((auth.uid())::text) THEN
    RETURN json_build_object('bientot', true);
  END IF;
  IF NOT _au_camp(v_moi) THEN
    RAISE EXCEPTION 'porteur' USING ERRCODE = '42501';
  END IF;

  RETURN (
    WITH mots AS (
      SELECT * FROM mots_au_camp WHERE created_at > now() - interval '24 hours'
    ),
    conteurs AS (
      SELECT DISTINCT ON (r.auteur) r.auteur, r.id, r.titre, r.created_at
      FROM recits r
      WHERE NOT r.masque AND r.created_at > now() - interval '7 days'
      ORDER BY r.auteur, r.created_at DESC
    ),
    coin AS (
      SELECT u.id,
             user_public_name(u.id, u.display_name, u.first_name) AS nom,
             u.avatar_url AS avatar,
             f.vu_a,
             COALESCE(f.vu_a > now() - interval '5 minutes', false) AS en_ligne,
             c.id AS recit, c.titre AS recit_titre,
             m.texte AS mot, m.voix AS mot_voix,
             -- 634 : sa dernière publication, mot ou récit, pour l'ordre du coin.
             GREATEST(m.created_at, c.created_at) AS publie_le,
             -- 622 : qui a réagi à son mot (un nouveau mot repart de zéro), à la vue de tous.
             (SELECT COALESCE(json_agg(json_build_object(
                 'qui', r.qui, 'nom', user_public_name(ru.id, ru.display_name, ru.first_name),
                 'avatar', ru.avatar_url, 'emotion', r.emotion, 'note', r.note, 'moi', r.qui = v_moi)
                 ORDER BY r.quand), '[]')
              FROM reactions_mots r JOIN users ru ON ru.id = r.qui
              WHERE r.auteur = u.id AND r.mot_le = m.created_at AND ru.supprime_le IS NULL) AS reactions,
             -- 630 : les mêmes, comptées par émotion, et la mienne.
             _compte_emotions(ARRAY(SELECT r.emotion FROM reactions_mots r JOIN users ru ON ru.id = r.qui
              WHERE r.auteur = u.id AND r.mot_le = m.created_at AND ru.supprime_le IS NULL)) AS emotions,
             (SELECT r.emotion FROM reactions_mots r
              WHERE r.auteur = u.id AND r.mot_le = m.created_at AND r.qui = v_moi) AS mienne,
             -- 629 : combien lui ont répondu au Registre (canal du Campement), sur ce mot-ci.
             (SELECT count(*) FROM chat_messages cm
              WHERE cm.channel = 'campement' AND cm.retire_le IS NULL
                AND cm.cite->>'auteur' = u.id AND (cm.cite->>'mot_le')::timestamptz = m.created_at) AS reponses
      FROM users u
      LEFT JOIN au_feu f ON f.user_id = u.id AND f.vu_a > now() - interval '24 hours'
      LEFT JOIN conteurs c ON c.auteur = u.id
      LEFT JOIN mots m ON m.auteur = u.id
      WHERE (f.user_id IS NOT NULL OR c.auteur IS NOT NULL OR m.auteur IS NOT NULL)
        AND u.supprime_le IS NULL
    ),
    -- 631 : les hauts faits calculés une fois, pour la liste comme pour le chiffre.
    tous_les_faits AS (
      SELECT * FROM _hauts_faits()
    ),
    faits AS (
      SELECT h.*, user_public_name(u.id, u.display_name, u.first_name) AS nom, u.avatar_url AS avatar,
             _compte_emotions(ARRAY(SELECT c.emotion FROM chopes_faits c WHERE c.fait = h.fait)) AS emotions,
             (SELECT c.emotion FROM chopes_faits c WHERE c.fait = h.fait AND c.user_id = v_moi) AS mienne
      FROM tous_les_faits h JOIN users u ON u.id = h.qui
      ORDER BY h.quand DESC
      LIMIT 10
    )
    SELECT json_build_object(
      'porteur', true,
      -- Les trente premiers ; le nombre dit combien sont passés en tout.
      -- 634 : en ligne d'abord, puis la publication la plus récente (un récit compte comme un mot),
      -- puis le dernier passage.
      'coin', (SELECT COALESCE(json_agg(c), '[]') FROM (
                 SELECT * FROM coin
                 ORDER BY en_ligne DESC, publie_le DESC NULLS LAST, vu_a DESC NULLS LAST LIMIT 30) c),
      'au_coin', (SELECT count(*) FROM coin),
      'mon_mot', (SELECT json_build_object('texte', texte, 'voix', voix, 'created_at', created_at)
                  FROM mots WHERE auteur = v_moi),
      'chiffres', json_build_object(
        'recits', (SELECT count(*) FROM recits
                   WHERE NOT masque AND created_at > now() - interval '7 days'),
        'emotions', (SELECT count(*) FROM chopes c JOIN recits r ON r.id = c.recit
                   WHERE NOT r.masque AND r.created_at > now() - interval '7 days'),
        'nouveaux', (SELECT count(*) FROM tous_les_faits h WHERE h.genre = 'fragment')),
      'hauts_faits', (SELECT COALESCE(json_agg(json_build_object(
          'fait', f.fait, 'qui', f.qui, 'nom', f.nom, 'avatar', f.avatar, 'genre', f.genre,
          'sujet', f.sujet, 'palier', f.palier, 'quand', f.quand, 'emotions', f.emotions, 'mienne', f.mienne)
          ORDER BY f.quand DESC), '[]') FROM faits f)
    )
  );
END;
$function$;
