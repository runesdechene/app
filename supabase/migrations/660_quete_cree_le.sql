-- WHY: une quête de la marque monte dans les nouvelles du camp, rangée par sa date de pose :
--      _quete_json rend désormais cree_le. Définition live copiée entière, une clé ajoutée.
CREATE OR REPLACE FUNCTION public._quete_json(q quetes, p_moi text)
 RETURNS json
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  SELECT json_build_object(
    'id', q.id, 'titre', q.titre, 'description', q.description, 'photo', q.photo,
    'quand', q.quand, 'debut', q.debut, 'fin_saisie', q.fin_saisie, 'fin', q.fin,
    'issue', q.issue, 'souvenir', q.souvenir, 'marque', q.marque, 'mienne', q.auteur = p_moi,
    'cree_le', q.cree_le,
    'auteur', json_build_object('id', u.id,
               'nom', user_public_name(u.id, u.display_name, u.first_name), 'avatar', u.avatar_url))
  FROM users u WHERE u.id = q.auteur
$function$;
