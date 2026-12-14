# Le Campement — tranche 1 : la porte et les récits

> Spec : `docs/superpowers/specs/2026-10-22-campement-design.md` (§2, §4, §5 fil, §11.1).
> Maquette : artifact « Le Campement — le fil épuré » (Porte, Main, Partager).
> *[mon choix]* = décision de Claude, à relire.

## Hors tranche

Sondage, énigme, lieu ou zone (tranche 3) ; page « Le camp », mot de 24 h (tranche 2) ; PC
(tranche 4) ; vidéo ; tour de table (discussion sous un récit).

## 1. Base — migration `613_campement_recits.sql`

- **`recits`** : `id`, `auteur` (users.id), `texte`, `photos text[]` (chemins storage, 0 à 4),
  `voix text` (chemin), `emotion text` (liste fermée des 8), `evocation text`, `created_at`,
  `masque bool`. Au moins un support (CHECK). RLS : lecture et écriture seulement par RPC.
- **RPC** `partager_recit(...)` (Porteur, `_est_porteur`), `fil_du_campement()` (récits < 7 jours,
  non masqués, du plus récent ; avec auteur, chopes, « vu »), `tous_les_recits(p_avant)` (archive,
  paginée), `masquer_recit(id)` (admin, comme Messages).
- **Chope** *[mon choix]* : on réutilise `saluts` et `saluer` avec `evenement = 'recit:<id>'` ;
  seule `_auteur_du_chemin` apprend ce préfixe (définition live copiée). Pas de nouvelle table.
- **« Vu »** : table `recits_vus (user_id, recit_id)` pour savoir où le fil s'arrête.

## 2. Stockage *[mon choix]*

Bucket existant `place-images`, chemins `recits/{auteur}/{uuid}.webp` (photos, 1920 px, WebP 82 %,
helper `photos.ts`) et `recits/{auteur}/{uuid}.webm` (voix, `MediaRecorder`, 2 min max).
**À vérifier** : que le bucket accepte l'audio (types MIME). Sinon : un bucket `recits` à créer à la
main dans le dashboard.

## 3. Front — `apps/web-v2/src/features/campement/`

- `api/` : `recits.ts` (les quatre RPC), `porteur` via `peutApprendreVue` déjà en place.
- `components/Porte` : la photo Anna (optimisée dans `assets/ui`), voile, braises, gains, deux
  boutons (boutique, `/scan`). Modèle : `ReserveAuxPorteurs`.
- `components/Fil` : un récit par écran, défilement vertical à ancrage (`scroll-snap`), chope au
  double toucher ; au bout, « Tu as entendu tous les récits de ce soir » + « Tous les récits ».
- `components/Recit` : photo / texte / voix (`LecteurAudio` des Fragments).
- `components/Partager` : support, émotion (ligne d'émojis), évocation, « Partager mon récit ».
- `components/TousLesRecits` : l'archive.
- `CampementScreen` : Porte si non-Porteur, sinon le Fil. Route `/campement` inchangée.

## 4. Vérifier

- Migration poussée, RPC testées en prod (Porteur, non-Porteur, admin).
- `pnpm dev` : porte, partage d'un récit de chaque support, fil, chope, archive ; `pnpm build`.
- Tests : le passage à l'archive après 7 jours (côté SQL), la porte selon le droit.

## Ouvert

- Modération : l'équipe masque depuis le Hub, comme Messages ? (proposé : un bouton dans le Hub en
  tranche 2, `masquer_recit` dès maintenant).
