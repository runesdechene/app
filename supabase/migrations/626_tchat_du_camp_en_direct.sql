-- WHY: le tchat du feu (maquette du 15/12) s'ouvre dans le camp, côte à côte avec les avatars : il
-- doit vivre en direct. Il lit le canal `campement` du Registre (mig 620), que le temps réel ne
-- pousse pas (aucune règle de lecture sur ce canal). Comme le reste du camp (mig 625), un message
-- écrit, modifié ou retiré sur ce canal diffuse le signal vide `bouge` ; l'appli relit le Registre.
-- Les cœurs (`saluts`) ne signalent pas : ils suivent au message suivant.
-- SCHEMA CHECKED (2026-12-15) :
--   chat_messages (id, channel varchar, user_id, content, created_at, modifie_le, retire_le) —
--   information_schema ; aucun déclencheur. Retirer un message est une mise à jour (`retire_le`).
--   _signaler_campement() — mig 625, live.

CREATE TRIGGER tchat_du_camp_en_direct AFTER INSERT OR UPDATE ON public.chat_messages
  FOR EACH ROW WHEN (NEW.channel = 'campement')
  EXECUTE FUNCTION public._signaler_campement();
