-- WHY: Écho 1.7.1 — le modèle « anniversaire » (1.5.0) n'était pas admis par la table : un brouillon ne
--      s'enregistrait pas (« violates check constraint missives_modele_check »). La contrainte l'admet.
-- SCHEMA CHECKED (14/12/2026) : 0001_socle.sql, colonne missives.modele.

ALTER TABLE public.missives
  DROP CONSTRAINT IF EXISTS missives_modele_check,
  ADD CONSTRAINT missives_modele_check CHECK (modele IN ('missive', 'fragment', 'carnet', 'lettre', 'anniversaire'));
