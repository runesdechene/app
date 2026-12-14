-- WHY: revue de sécurité de la 613 : `partager_recit` vérifiait ses fichiers par `LIKE '%…'`, qui
--      laissait passer une adresse d'un autre site contenant le même chemin (une image ou une voix
--      servie d'ailleurs, chargée par chaque Porteur qui lit le récit). On reprend le contrôle
--      d'`ajouter_lieu` (mig 428) : l'adresse commence par celle du projet, le nom de fichier est
--      strict, et le fichier existe dans le stockage.
-- SCHEMA CHECKED (14/12) : partager_recit copiée de la 613, appliquée le jour même (live = 613) ;
--      storage.objects(bucket_id, name) ; la voix arrive en .webm ou .m4a (useEnregistreur).

CREATE OR REPLACE FUNCTION public.partager_recit(
  p_titre text, p_texte text DEFAULT NULL, p_photos text[] DEFAULT '{}', p_voix text DEFAULT NULL,
  p_emotion text DEFAULT NULL, p_evocation text DEFAULT NULL)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_moi text := (auth.uid())::text;
  v_seau text := 'https://ukpapqssgsxirsgmcvof.supabase.co/storage/v1/object/public/place-images/';
  v_id uuid;
BEGIN
  IF v_moi IS NULL OR NOT (_is_admin() OR _est_porteur(v_moi)) THEN
    RAISE EXCEPTION 'porteur' USING ERRCODE = '42501';
  END IF;
  -- Chaque fichier : dans mon dossier, un nom sans détour, et bien présent dans le stockage.
  IF EXISTS (SELECT 1 FROM unnest(COALESCE(p_photos, '{}')) u
             WHERE left(u, length(v_seau || 'places/' || v_moi || '/')) <> v_seau || 'places/' || v_moi || '/'
                OR substr(u, length(v_seau || 'places/' || v_moi || '/') + 1) !~ '^[A-Za-z0-9-]+\.webp$'
                OR NOT EXISTS (SELECT 1 FROM storage.objects o
                               WHERE o.bucket_id = 'place-images' AND o.name = substr(u, length(v_seau) + 1)))
     OR (p_voix IS NOT NULL AND (
           left(p_voix, length(v_seau || v_moi || '/recits/')) <> v_seau || v_moi || '/recits/'
        OR substr(p_voix, length(v_seau || v_moi || '/recits/') + 1) !~ '^[A-Za-z0-9-]+\.(webm|m4a)$'
        OR NOT EXISTS (SELECT 1 FROM storage.objects o
                       WHERE o.bucket_id = 'place-images' AND o.name = substr(p_voix, length(v_seau) + 1))))
  THEN
    RAISE EXCEPTION 'fichier' USING ERRCODE = '22023';
  END IF;
  INSERT INTO recits (auteur, titre, texte, photos, voix, emotion, evocation)
  VALUES (v_moi, btrim(p_titre), NULLIF(btrim(p_texte), ''), COALESCE(p_photos, '{}'), p_voix, p_emotion,
          NULLIF(btrim(p_evocation), ''))
  RETURNING id INTO v_id;
  RETURN v_id;
END;
$function$;
