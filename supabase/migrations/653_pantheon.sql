-- WHY: le Panthéon, second onglet de la feuille du feu (maquette « Tour du feu », 20/12/2026, tranche 6) :
-- le nombre de Porteurs, les motifs du catalogue, le classement des collections (nombre de Fragments
-- visibles, ex aequo au même rang) et les plus anciens Porteurs (jour de leur premier Fragment).
-- Ouvert à tous ceux de l'essai, comme le camp (mig 651). Les sept premiers de chaque liste, et moi.
-- SCHEMA CHECKED (21/12/2026, information_schema) : user_fragments.user_id (varchar), fragment_id (int),
--   unlocked_at (timestamptz) ; title_fragments.id (int), name, illustration_url, visible ;
--   users.id, display_name, first_name, avatar_url, supprime_le.

CREATE OR REPLACE FUNCTION pantheon() RETURNS json
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE
  v_moi text := (auth.uid())::text;
BEGIN
  IF NOT _essai_du_camp(v_moi) THEN
    RAISE EXCEPTION 'bientot' USING ERRCODE = '42501';
  END IF;
  RETURN (
    WITH motifs AS (
      SELECT id, name, illustration_url FROM title_fragments WHERE visible
    ),
    porteurs AS (
      SELECT f.user_id, count(DISTINCT f.fragment_id) AS n, min(f.unlocked_at) AS depuis,
             array_agg(DISTINCT f.fragment_id ORDER BY f.fragment_id) AS siens
      FROM user_fragments f
      JOIN motifs m ON m.id = f.fragment_id
      JOIN users u ON u.id = f.user_id AND u.supprime_le IS NULL
      GROUP BY f.user_id
    ),
    classes AS (
      SELECT p.*, rank() OVER (ORDER BY n DESC) AS rang,
             row_number() OVER (ORDER BY n DESC, depuis) AS ordre
      FROM porteurs p
    ),
    anciens AS (
      SELECT p.*, rank() OVER (ORDER BY (depuis AT TIME ZONE 'Europe/Paris')::date) AS rang,
             row_number() OVER (ORDER BY depuis, user_id) AS ordre
      FROM porteurs p
    )
    SELECT json_build_object(
      'porteurs', (SELECT count(*) FROM porteurs),
      'motifs', (SELECT COALESCE(json_agg(json_build_object(
                   'id', m.id, 'nom', m.name, 'image', m.illustration_url) ORDER BY m.id), '[]')
                 FROM motifs m),
      'collections', (SELECT COALESCE(json_agg(json_build_object(
                        'id', u.id, 'nom', user_public_name(u.id, u.display_name, u.first_name),
                        'avatar', u.avatar_url, 'moi', u.id = v_moi,
                        'rang', c.rang, 'nombre', c.n, 'motifs', c.siens, 'depuis', c.depuis)
                        ORDER BY c.ordre), '[]')
                      FROM classes c JOIN users u ON u.id = c.user_id
                      WHERE c.ordre <= 7 OR c.user_id = v_moi),
      'anciens', (SELECT COALESCE(json_agg(json_build_object(
                    'id', u.id, 'nom', user_public_name(u.id, u.display_name, u.first_name),
                    'avatar', u.avatar_url, 'moi', u.id = v_moi,
                    'rang', a.rang, 'nombre', a.n, 'motifs', a.siens, 'depuis', a.depuis)
                    ORDER BY a.ordre), '[]')
                  FROM anciens a JOIN users u ON u.id = a.user_id
                  WHERE a.ordre <= 7 OR a.user_id = v_moi)
    )
  );
END;
$$;

REVOKE ALL ON FUNCTION pantheon() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION pantheon() TO authenticated;
