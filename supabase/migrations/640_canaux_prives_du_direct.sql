-- WHY: deux choses passent par le temps réel « broadcast », et doivent rester entre ceux qui ont le
-- droit de les entendre.
--   1. La faille du signal du camp (mig 625) : `bouge` partait sur le sujet public `campement`.
--      N'importe qui (même sans compte, avec la clé publique) pouvait l'écouter — et y émettre, ce qui
--      faisait relire le camp à tous. Le signal devient privé : seul qui a le canal du camp l'entend,
--      et personne n'y émet que la base.
--   2. « Gautier écrit… » au Registre (Uriel, 17/12) : un signal sur `ecrit:<canal>`, rien en base.
--      Tout compte connecté l'entend et l'émet pour « Tout le monde » et « Bugs » ; pour le camp,
--      seulement qui a son canal.
-- Un canal privé ne s'ouvre que si une règle de `realtime.messages` le permet (SELECT pour écouter,
-- INSERT pour émettre). La table n'avait aucune règle : rien de privé n'existait encore.
-- SCHEMA CHECKED (2026-12-17) :
--   realtime.messages : RLS activée, aucune politique (pg_policy).
--   public._au_canal_du_camp(p_user text) boolean — live, SECURITY DEFINER (= _essai_du_camp).
--   public._signaler_campement() — définition live copiée entière ci-dessous, seul le dernier
--   argument de realtime.send change (false → true).

CREATE POLICY "Écouter le direct de ses canaux" ON realtime.messages
  FOR SELECT TO authenticated
  USING (
    realtime.messages.extension = 'broadcast'
    AND (
      realtime.topic() IN ('ecrit:general', 'ecrit:bugs')
      OR (
        realtime.topic() IN ('campement', 'ecrit:campement')
        AND public._au_canal_du_camp((auth.uid())::text)
      )
    )
  );

CREATE POLICY "Dire qu'on écrit" ON realtime.messages
  FOR INSERT TO authenticated
  WITH CHECK (
    realtime.messages.extension = 'broadcast'
    AND (
      realtime.topic() IN ('ecrit:general', 'ecrit:bugs')
      OR (
        realtime.topic() = 'ecrit:campement'
        AND public._au_canal_du_camp((auth.uid())::text)
      )
    )
  );

CREATE OR REPLACE FUNCTION public._signaler_campement()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
BEGIN
  BEGIN
    PERFORM realtime.send('{}'::jsonb, 'bouge', 'campement', true);
  EXCEPTION WHEN OTHERS THEN
    -- Un signal perdu ne doit jamais faire échouer le geste (poser un mot, réagir, voter).
    RAISE WARNING 'campement en direct : %', SQLERRM;
  END;
  RETURN NULL;
END;
$function$;
