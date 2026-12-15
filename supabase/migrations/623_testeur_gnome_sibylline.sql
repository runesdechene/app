-- WHY: Uriel (15/12) ajoute un testeur au Campement : Gnome Sibylline (Porteur, un Fragment).
-- La liste des testeurs est celle de la migration 621.
INSERT INTO public.testeurs_du_camp (user_id) VALUES ('f53474f0-7b6d-459e-81c4-7c67a14eb64e')
ON CONFLICT DO NOTHING;
