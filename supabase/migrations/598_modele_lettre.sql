-- 598 — Un quatrième modèle de Missive : la « lettre » simple, sans mise en forme (Uriel, 01/12/2026).
ALTER TABLE public.missives
  DROP CONSTRAINT missives_modele_check,
  ADD CONSTRAINT missives_modele_check CHECK (modele IN ('missive', 'fragment', 'carnet', 'lettre'));
