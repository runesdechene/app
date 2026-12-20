-- WHY: le tableau de quêtes du Campement (maquette du 20/12/2026, tranche 5). Chacun lance une quête
-- à la fois ; l'équipe en pose plusieurs, signées Runes de Chêne et épinglées en haut. Une quête
-- quitte le tableau le lendemain de sa date (sans date : un mois après son lancement) ; ce jour-là
-- son auteur dit si elle a réussi, puis peut y joindre un souvenir (photo, vidéo ou audio).
-- Ouvert à tous ceux de l'essai (_essai_du_camp), comme le camp (mig 651).
-- SCHEMA CHECKED (21/12/2026, définitions live de vie_du_camp et partager_recit) : users.id (text),
--   display_name, first_name, avatar_url, supprime_le ; storage.objects.bucket_id, name ;
--   user_public_name(id, display_name, first_name) ; _essai_du_camp(text) ; _is_admin().

CREATE TABLE quetes (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  auteur      text NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  marque      boolean NOT NULL DEFAULT false,
  titre       text NOT NULL CHECK (char_length(titre) BETWEEN 1 AND 32),
  description text CHECK (char_length(description) <= 280),
  photo       text,
  quand       text CHECK (quand IN ('jour', 'limite', 'periode')),
  debut       date,
  fin_saisie  date,
  fin         date NOT NULL,
  issue       text CHECK (issue IN ('reussie', 'echouee')),
  souvenir    text,
  cree_le     timestamptz NOT NULL DEFAULT now(),
  modifie_le  timestamptz NOT NULL DEFAULT now(),
  CHECK ((quand IS NULL) = (debut IS NULL)),
  CHECK (quand = 'periode' OR fin_saisie IS NULL)
);
CREATE INDEX quetes_fin ON quetes (fin DESC);
-- Une seule quête sans bilan par personne ; la marque en pose autant qu'elle veut.
CREATE UNIQUE INDEX quetes_une_par_personne ON quetes (auteur) WHERE issue IS NULL AND NOT marque;

ALTER TABLE quetes ENABLE ROW LEVEL SECURITY; -- aucune policy : tout passe par les RPC ci-dessous

-- Le jour du camp : Paris, pas l'heure du serveur.
CREATE OR REPLACE FUNCTION _aujourdhui() RETURNS date
LANGUAGE sql STABLE AS $$ SELECT (now() AT TIME ZONE 'Europe/Paris')::date $$;

-- Un fichier envoyé par moi dans le seau : une photo préparée, ou une voix, une vidéo.
CREATE OR REPLACE FUNCTION _mon_fichier(p_url text, p_moi text) RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
  WITH s AS (SELECT 'https://ukpapqssgsxirsgmcvof.supabase.co/storage/v1/object/public/place-images/' AS seau)
  SELECT (substr(p_url, length(s.seau) + 1) ~ ('^places/' || p_moi || '/[A-Za-z0-9-]+\.webp$')
       OR substr(p_url, length(s.seau) + 1) ~ ('^' || p_moi || '/recits/[A-Za-z0-9-]+\.(webm|m4a|mp4|mov)$'))
     AND left(p_url, length(s.seau)) = s.seau
     AND EXISTS (SELECT 1 FROM storage.objects o
                 WHERE o.bucket_id = 'place-images' AND o.name = substr(p_url, length(s.seau) + 1))
  FROM s
$$;

CREATE OR REPLACE FUNCTION _quete_json(q quetes, p_moi text) RETURNS json
LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
  SELECT json_build_object(
    'id', q.id, 'titre', q.titre, 'description', q.description, 'photo', q.photo,
    'quand', q.quand, 'debut', q.debut, 'fin_saisie', q.fin_saisie, 'fin', q.fin,
    'issue', q.issue, 'souvenir', q.souvenir, 'marque', q.marque, 'mienne', q.auteur = p_moi,
    'auteur', json_build_object('id', u.id,
               'nom', user_public_name(u.id, u.display_name, u.first_name), 'avatar', u.avatar_url))
  FROM users u WHERE u.id = q.auteur
$$;

-- Le tableau : la marque épinglée, puis les autres du plus récent ; en tête, mon bilan à faire.
CREATE OR REPLACE FUNCTION tableau_des_quetes() RETURNS json
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE
  v_moi text := (auth.uid())::text;
BEGIN
  IF NOT _essai_du_camp(v_moi) THEN
    RAISE EXCEPTION 'bientot' USING ERRCODE = '42501';
  END IF;
  RETURN json_build_object(
    'quetes', (SELECT COALESCE(json_agg(_quete_json(q, v_moi) ORDER BY q.marque DESC, q.cree_le DESC), '[]')
               FROM quetes q JOIN users u ON u.id = q.auteur AND u.supprime_le IS NULL
               WHERE q.fin >= _aujourdhui()),
    'bilan', (SELECT _quete_json(q, v_moi) FROM quetes q
              WHERE q.auteur = v_moi AND q.issue IS NULL AND q.fin < _aujourdhui()
              ORDER BY q.fin LIMIT 1));
END;
$$;

-- Les archives : les quêtes passées, de la plus récente.
CREATE OR REPLACE FUNCTION archives_des_quetes() RETURNS json
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE
  v_moi text := (auth.uid())::text;
BEGIN
  IF NOT _essai_du_camp(v_moi) THEN
    RAISE EXCEPTION 'bientot' USING ERRCODE = '42501';
  END IF;
  RETURN (SELECT COALESCE(json_agg(_quete_json(q, v_moi) ORDER BY q.fin DESC, q.cree_le DESC), '[]')
          FROM (SELECT q.* FROM quetes q JOIN users u ON u.id = q.auteur AND u.supprime_le IS NULL
                WHERE q.fin < _aujourdhui() ORDER BY q.fin DESC LIMIT 60) q);
END;
$$;

-- Lancer (p_id nul) ou modifier ma quête. La fin : la date, la fin de la période, ou un mois.
CREATE OR REPLACE FUNCTION poser_quete(
  p_titre text, p_id uuid DEFAULT NULL, p_description text DEFAULT NULL, p_photo text DEFAULT NULL,
  p_quand text DEFAULT NULL, p_debut date DEFAULT NULL, p_fin date DEFAULT NULL
) RETURNS uuid
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE
  v_moi text := (auth.uid())::text;
  v_titre text := NULLIF(btrim(p_titre), '');
  v_description text := NULLIF(btrim(p_description), '');
  v_fin_saisie date := CASE WHEN p_quand = 'periode' THEN COALESCE(p_fin, p_debut) END;
  v_fin date;
  v_id uuid;
BEGIN
  IF NOT _essai_du_camp(v_moi) THEN
    RAISE EXCEPTION 'bientot' USING ERRCODE = '42501';
  END IF;
  IF v_titre IS NULL OR char_length(v_titre) > 32 OR char_length(v_description) > 280 THEN
    RAISE EXCEPTION 'titre' USING ERRCODE = '22023';
  END IF;
  IF (p_quand IS NULL) <> (p_debut IS NULL) OR p_debut < _aujourdhui() OR v_fin_saisie < p_debut THEN
    RAISE EXCEPTION 'date' USING ERRCODE = '22023';
  END IF;
  IF p_photo IS NOT NULL AND NOT _mon_fichier(p_photo, v_moi) THEN
    RAISE EXCEPTION 'fichier' USING ERRCODE = '22023';
  END IF;
  v_fin := COALESCE(v_fin_saisie, p_debut, _aujourdhui() + interval '1 month');

  IF p_id IS NULL THEN
    INSERT INTO quetes (auteur, marque, titre, description, photo, quand, debut, fin_saisie, fin)
    VALUES (v_moi, _is_admin(), v_titre, v_description, p_photo, p_quand, p_debut, v_fin_saisie, v_fin)
    RETURNING id INTO v_id;
  ELSE
    UPDATE quetes SET titre = v_titre, description = v_description, photo = p_photo, quand = p_quand,
                      debut = p_debut, fin_saisie = v_fin_saisie, fin = v_fin, modifie_le = now()
    WHERE id = p_id AND auteur = v_moi AND issue IS NULL
    RETURNING id INTO v_id;
    IF v_id IS NULL THEN
      RAISE EXCEPTION 'Introuvable' USING ERRCODE = 'P0002';
    END IF;
  END IF;
  RETURN v_id;
EXCEPTION WHEN unique_violation THEN
  RAISE EXCEPTION 'une quête à la fois' USING ERRCODE = '23505';
END;
$$;

-- Retirer ma quête du tableau, avant son bilan.
CREATE OR REPLACE FUNCTION retirer_quete(p_id uuid) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
BEGIN
  DELETE FROM quetes WHERE id = p_id AND auteur = (auth.uid())::text AND issue IS NULL;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Introuvable' USING ERRCODE = 'P0002';
  END IF;
END;
$$;

-- Le bilan, une fois la quête passée.
CREATE OR REPLACE FUNCTION bilan_de_quete(p_id uuid, p_issue text) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
BEGIN
  IF p_issue NOT IN ('reussie', 'echouee') THEN
    RAISE EXCEPTION 'issue' USING ERRCODE = '22023';
  END IF;
  UPDATE quetes SET issue = p_issue, modifie_le = now()
  WHERE id = p_id AND auteur = (auth.uid())::text AND issue IS NULL AND fin < _aujourdhui();
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Introuvable' USING ERRCODE = 'P0002';
  END IF;
END;
$$;

-- Le souvenir d'une quête passée : une photo, une vidéo ou une voix.
CREATE OR REPLACE FUNCTION souvenir_de_quete(p_id uuid, p_souvenir text) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE
  v_moi text := (auth.uid())::text;
BEGIN
  IF NOT _mon_fichier(p_souvenir, v_moi) THEN
    RAISE EXCEPTION 'fichier' USING ERRCODE = '22023';
  END IF;
  UPDATE quetes SET souvenir = p_souvenir, modifie_le = now()
  WHERE id = p_id AND auteur = v_moi AND issue IS NOT NULL;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Introuvable' USING ERRCODE = 'P0002';
  END IF;
END;
$$;

REVOKE ALL ON FUNCTION _mon_fichier(text, text), _quete_json(quetes, text) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION tableau_des_quetes(), archives_des_quetes(),
  poser_quete(text, uuid, text, text, text, date, date), retirer_quete(uuid),
  bilan_de_quete(uuid, text), souvenir_de_quete(uuid, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION tableau_des_quetes(), archives_des_quetes(),
  poser_quete(text, uuid, text, text, text, date, date), retirer_quete(uuid),
  bilan_de_quete(uuid, text), souvenir_de_quete(uuid, text) TO authenticated;
