# Maquettes — elles portent la DA d'Explore

> Payé le 14/12/2026 : la première maquette du Campement épuré avait un style « zen »
> inventé ; Uriel ne reconnaissait plus Explore.

Toute maquette (Claude Design, artifact, HTML) part de la DA réelle, jamais d'un style inventé,
même quand Uriel demande « plus épuré » ou « plus moderne » : on épure **avec** ses pièces.

- Couleurs, polices, rayons, ombres : `packages/da/tokens.css` (Bebas Neue, Cabin,
  Cabin Condensed, IM Fell English).
- Fond parchemin, icônes, lisière de la barre, photos des portes : `apps/web-v2/src/assets/ui/`,
  envoyés tels quels sur la maquette (icônes en masque, teinte `--color-encre`).
- **Une bulle, une feuille, un fond d'écran PC : le parchemin nu** (`fond-parchemin-nu.webp`, Uriel, 21/12,
  « toujours ce même bug de fond ») : l'entrelacs de `fond-parchemin` apparaît en haut de tout ce qui le
  reprend. Avant de recopier une bulle existante, relire son `background`. Taille `cover`, jamais `390px auto` : à 390 px
  de large le parchemin ne fait que 552 px de haut, une bulle plus haute le répète et montre une couture en haut
  et en bas (Uriel, 22/12).
- **Peu d'infos** (Uriel, 14/12 : « tu es trop bavard, ça fatigue l'esprit ») : un écran dit une
  chose, une phrase plutôt que trois, pas de liste de promesses ni de chiffres en plus. Pareil
  pour les réponses à Uriel : courtes.
- **Éditorial, pas logiciel** (Uriel, 14/12) : une porte, une entrée, une page qui doit donner
  envie se compose comme une couverture de magazine. Une vraie photo de la marque en pleine page
  sous un voile, un grand titre, un peu de mouvement (braises). Pas des blocs empilés comme un
  formulaire. Partir des pages qui existent déjà (l'entrée de l'appli, ses photos) avant d'en
  inventer. Alléger, c'est retirer le bruit, pas ce qui fait envie (aperçus, gains).
- **La DA est douce** (Uriel, 20/12, « tu oublies constamment cette règle ») : tout ce qui se pose sur le décor
  ou le parchemin est translucide (`--color-sur-accent` à 50 %), icône estompée, sans ombre dure. Jamais de
  pastille opaque, de blanc plein ni de bloc sombre. À relire sur chaque capture avant de la montrer.
- **Un ajout ne s'empile pas** (Uriel, 20/12, « ça redevient le bordel cette interface ») : une ligne de liste,
  c'est une image et deux lignes de texte. Un état (réussie, échouée) est une icône simple au trait, marron
  foncé (`--color-pilule-texte`) : ni sceau, ni pastille, ni relief (« pâte à modeler »). Elle se place
  petite, dans la phrase : seule à droite d'une ligne, elle passe pour un bouton.
- **Jamais d'italique** (Uriel, 14/12), ni en Cabin ni en IM Fell : citations et récits restent droits.
- Briques : les styles de `apps/web-v2/src/shared/ui/` (Segments, Button, Pastille, Feuille…)
  et la vraie barre (`app/shell/TabBar.module.css`).
- **Un texte posé à nu sur le parchemin porte un halo** (Uriel, 21/12, « tu oublies constamment que ça passe
  par dessus des entrelacs ») : `text-shadow` parchemin en trois couches, comme « Autour du feu ».
- **Une nouvelle bulle du Campement part d'une bulle déjà validée** (Uriel, 20/12, après cinq versions
  refusées du tableau de quêtes) : un objet du décor s'ouvre en bulle avec sa pointe, comme le
  sondage, sur parchemin. Chaque élément a son fond, `--color-sur-accent` à 50 % (jamais un blanc
  opaque), sans lignes de séparation. Pas de défilement horizontal ajouté, pas de décor inventé.
- **Une bulle, une seule règle de marges** (Uriel, 22/12, « tu continues à niquer les marges ») : les blocs
  à 14 px du bord, le texte à 26 px (14 + 12), titre de la bulle compris. Mesurer les bords gauches
  (`getBoundingClientRect`) avant de montrer : à l'œil, un écart de 4 px passe. Dans une copie d'une
  maquette `.dc.html`, ses classes globales (`.defile`, `.photo`, `.fond`, `.tente`) s'appliquent aux
  ajouts : préfixer les nôtres.
- **Un décor animé ne s'anime pas au téléphone** (payé le 21/12, « inutilisable tellement ça lag ») : une image
  SVG animée se redessine entière à chaque image, filtres compris. Au téléphone, le décor est figé et seul
  ce qui bouge (le feu) vit dans un petit calque à part (`scripts/decor-fige.py`) ; le PC garde l'animé.
  Jamais de filtre SVG dans un décor : la neige est une copie blanche de la forme.
- **Une bulle du camp se ferme avant d'emmener ailleurs** (payé le 22/12) : elle se rend en portail dans la coquille,
  hors de l'onglet ; l'onglet Campement reste monté, caché, et la bulle resterait par-dessus Messages. Au téléphone,
  un geste qui mène à un autre onglet appelle `onFermer()` puis `useOuvrirLeTchat`.
