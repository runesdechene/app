-- WHY: la 640 gardait les sujets privés du camp par `_au_canal_du_camp(auth.uid())`, que le rôle
-- `authenticated` ne peut pas exécuter (fonction interne, fermée). La règle échouait pour tout compte :
-- le direct du camp était coupé. `canal_du_camp()` dit la même chose pour l'appelant et lui est
-- ouverte (l'appli l'appelle déjà) : les deux règles passent par elle.
-- SCHEMA CHECKED (2026-12-17) :
--   public.canal_du_camp() boolean — live : SELECT _au_canal_du_camp(auth.uid()::text) ;
--   EXECUTE accordé à authenticated (has_function_privilege).
--   Politiques « Écouter le direct de ses canaux » et « Dire qu'on écrit » sur realtime.messages (640).

DROP POLICY IF EXISTS "Écouter le direct de ses canaux" ON realtime.messages;
DROP POLICY IF EXISTS "Dire qu'on écrit" ON realtime.messages;

CREATE POLICY "Écouter le direct de ses canaux" ON realtime.messages
  FOR SELECT TO authenticated
  USING (
    realtime.messages.extension = 'broadcast'
    AND (
      realtime.topic() IN ('ecrit:general', 'ecrit:bugs')
      OR (realtime.topic() IN ('campement', 'ecrit:campement') AND public.canal_du_camp())
    )
  );

CREATE POLICY "Dire qu'on écrit" ON realtime.messages
  FOR INSERT TO authenticated
  WITH CHECK (
    realtime.messages.extension = 'broadcast'
    AND (
      realtime.topic() IN ('ecrit:general', 'ecrit:bugs')
      OR (realtime.topic() = 'ecrit:campement' AND public.canal_du_camp())
    )
  );
