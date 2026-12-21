-- WHY: les nouvelles « Nouveau lieu » du camp (fait `ajout:<auteur>:<lieu>`, mig 649) ne recevaient
--      aucune émotion : la contrainte de chopes_faits n'acceptait que `fragment:…` et `lieux:…:<n>`.
--      reagir_au_fait levait 23514 et la pastille revenait à zéro sans rien dire (Uriel, 21/12).
-- SCHEMA CHECKED (21/12) : contrainte live = CHECK (fait ~ '^(fragment:[^:]+|lieux:[^:]+:[0-9]+)$') ;
--      reagir_au_fait (live) vérifie déjà le fait dans _nouvelles_du_camp() et l'auteur en 2e morceau.

ALTER TABLE public.chopes_faits DROP CONSTRAINT chopes_faits_fait_check;

ALTER TABLE public.chopes_faits ADD CONSTRAINT chopes_faits_fait_check
  CHECK (fait ~ '^(fragment:[^:]+|lieux:[^:]+:[0-9]+|ajout:[^:]+:[^:]+)$');
