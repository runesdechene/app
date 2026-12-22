-- WHY: le cap de la tente = la dernière annonce « direction » publiée ; ses appels sont fixes, dans le code
ALTER TABLE public.announcements DROP CONSTRAINT announcements_type_check;
ALTER TABLE public.announcements ADD CONSTRAINT announcements_type_check
  CHECK (type = ANY (ARRAY['produit','app','marque','direction']));
