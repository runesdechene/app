# Le Campement — conception

> Brainstorming avec Uriel, 22/10/2026, **refondu le 14/12/2026** (le fil de récits, la page du camp,
> la porte, le PC, les énigmes des Porteurs). Remplace §9 de `2026-08-18-app-v2-design.md` pour la
> place, l'accès et le contenu ; en garde les règles du vote, l'archive et la porte.
> Maquette : artifact « Le Campement — le fil épuré » (téléphone, PC, page d'ajout, porte).
> Décisions courtes : `_État.md` d'Explore dans le vault. *[mon choix]* = décision de Claude, à relire.

## 1. Intention

Explore est le cadeau qui convertit ; **le Campement fidélise**. C'est le coin du feu des Porteurs :
on y partage ce qu'on découvre, on y décide avec la marque, on s'y donne rendez-vous. Le ton : **des
explorateurs érudits**. Le périmètre : l'Histoire, l'aventure, la nature, le patrimoine, la musique
quand elle porte cet esprit.

**Anti-objectifs** : compliqué à comprendre ; un classement de personnes (pas de « plus fêtés de la
semaine ») ; un réseau social de plus ; un vote que la marque n'honore pas ; un salon vocal en direct
(trop peu de monde pour l'instant).

## 2. Accès et porte

- **Tout le Campement est réservé aux Porteurs** (≥ 1 Fragment, `user_fragments`, à vie), coin du feu
  compris. Le canal général de Messages reste ouvert à tous.
- **La porte** (sans Fragment), validée le 14/12 : la photo « feu de camp, vertical, Anna » en pleine
  page sous un voile, des braises qui montent. En haut « Une place t'attend auprès du feu », « Ton
  premier Fragment t'ouvre le camp, pour toujours », les avatars **floutés** du coin du feu et leur
  nombre. En bas trois gains (partager ses découvertes, voter le prochain Fragment, Couronnes et ventes
  privées), **Rejoindre la Confrérie** (→ boutique) et **J'ai déjà un Fragment** (→ scan). Aucun nom,
  aucun récit, jamais les motifs candidats d'un vote.

## 3. Place dans l'appli

- **Téléphone** : la porte « Le Campement » de l'entrée (02/12) ouvre le Campement ; il garde son
  adresse `/campement`. La barre du bas reste celle d'aujourd'hui.
- **PC** : le Campement **prend la place de la carte** (le sélecteur Carte / Campement de la barre,
  `SelecteurDeMode`). La bande marron du camp reste en haut, le reste sur fond clair. **La discussion
  reste dans le tiroir Messages**, qui gagne un **canal « Campement »**, choisi d'office quand on arrive
  au camp. Pas de seconde discussion dans le camp.

## 4. Le récit

Le cœur du Campement. Un Porteur partage une découverte ; les autres la lisent comme une story.

- **Il se compose** : un **support** (texte, photos, voix ; vidéo plus tard), et s'il veut, **par-dessus,
  un sondage ou une énigme** (un texte seul peut porter un sondage ou une énigme seule).
- **Ce que ça lui fait** : une émotion, avec son émoji, sur une ligne qui défile (émerveillé, intrigué,
  ému, fier, songeur, amusé, en colère, dégoûté : les émotions sombres ont leur place), et une phrase,
  « ce que ça t'évoque ».
- **Sur la Carte, s'il veut** : nulle part, **un lieu** (le récit n'apparaît qu'à qui découvre ce lieu)
  ou **une zone** (un cercle : il apparaît sur la Carte pour tout le monde).
- **Il vit 7 jours** dans le fil, puis rejoint **Tous les récits**, l'archive, où il se relit.
- **La chope sert seulement à féliciter** (double toucher ou bouton) : un compteur, l'auteur prévenu,
  pas de liste de noms. *[mon choix : sur le modèle de `saluts`]*
- **Le tour de table** : la discussion sous un récit. *[mon choix : un fil par récit, sur le modèle de
  `mission_messages`]*
- Le bouton : **« Partager une découverte »** ; dans la page d'ajout, **« Partager mon récit »**.

## 5. Le fil, puis la page du camp

- **Le Campement s'ouvre sur les récits**, un par écran, plein écran, qu'on fait défiler vers le bas.
  Sur PC, un récit s'ouvre **en grand à la place du camp** (au format téléphone, ses gestes à côté,
  flèches précédent / suivant, « Retour au camp »).
- **Au bout des récits jamais vus, la page « Le camp »** (pas de scène dessinée : Uriel la dessinera
  plus tard) :
  1. en tête marron, sur l'image du porte-étendard : **le coin du feu**, ceux qui sont en ligne, ceux
     passés ce soir, ceux qui ont raconté cette semaine (anneau or) ;
  2. **ton mot au camp** : un texte ou un vocal, un par personne, qui dure **24 h ou jusqu'au suivant** ;
  3. sur parchemin : **les récits de la semaine**, trois chiffres (récits, chopes levées, nouveaux
     Porteurs), **les sondages** en cartes horizontales, **les hauts faits** (un Fragment, une énigme
     percée, un 50ᵉ lieu…), et « Partager une découverte ».

## 6. L'énigme d'un Porteur

On **agrandit le jeu d'énigmes existant**, on ne le remplace pas (Uriel, 14/12 ; spec
`2026-10-07-v2-enigmes-design.md`).

- **Même table `enigmas`** (question, choix, bonne réponse, « Le savais-tu ? »), **même geste pour
  percer** (`percer_enigme`), mêmes points et titres de connaissance.
- **Reliée à une zone** : un éveil posé dans son cercle, visible de tous, comme celles de la marque.
- **Reliée à un lieu** : visible seulement après la découverte du lieu (neuf : brancher la découverte).
- **Sans lieu** : elle vit au Campement, on y répond dans le récit.
- **À ajouter** : l'auteur (un Porteur), le lien au récit, l'ancrage à un lieu, les Couronnes de
  l'auteur et de qui trouve, le **filtre léger du Hub** avant qu'elle apparaisse sur la Carte.
- Les énigmes de la marque restent comme elles sont, rares et soignées.

## 7. Le sondage

- **Un Porteur** peut poser un sondage sur son récit (une question, des choix). Le score se découvre
  après avoir voté.
- **Le vote de la marque** reste à part, marqué « Officiel » : seule la marque en lance (le prochain
  Fragment, les festivals). L'e-mail l'annonce, on vote au Campement. Règles de §9 de la spec V2 : un
  choix entre des candidats, un Porteur une voix, totaux publics, voix anonymes, l'engagement de la
  marque écrit, **l'archive** des décisions et des refus motivés. Le Hub crée le vote et écrit la décision.

## 8. Le rendez-vous

Un récit comme un autre, avec **« J'y serai »** et un lieu, des dates (Uriel, 14/12).
C'est l'appel de type rendez-vous déjà prévu (`missions` + `kind`). Seule la marque peut le rendre
public ; un rendez-vous de Porteur reste entre Porteurs.

## 9. Ce qui appartient au Porteur

**Le Codex** (lot à part), **les Couronnes** et **le code de parrainage** au Compte (barème du 28/09,
`user_crowns` gardé), **les ventes privées** annoncées par la marque au camp.

## 10. Ce qui existe déjà

`user_fragments` · Messages et ses canaux (`chat_messages`, `ChoixCanal`) · `missions`,
`mission_messages` · `LecteurAudio` · `saluts` · `user_crowns` · le jeu d'énigmes (`enigmas`,
`enigmes_eveillees`, `percer_enigme`, migrations 440-450) · la découverte des lieux (`places_discovered`) ·
la coquille PC (`Shell`, `SelecteurDeMode`, le tiroir). Le builder part de là avant de créer.

## 11. Ordre de construction

1. **La porte et les récits** : la porte ; partager un récit (texte, photos, voix, émotion) ; le fil de
   7 jours et la chope ; Tous les récits.
2. **La page du camp** : le coin du feu, le mot de 24 h, les hauts faits, les chiffres.
3. **Par-dessus** : le sondage, puis l'énigme sur le jeu existant, avec lieu ou zone.
4. **Le PC** : le camp à la place de la carte, le canal Campement, le récit en grand.

Chaque tranche se maquette déjà ; chacune se livre et sert seule.

## 12. Ouvert

- **Le stockage des récits** : photos et voix (bucket, poids, durée) ; la vidéo plus tard.
- **La modération** : qui retire un récit ou un mot (l'équipe, comme pour Messages ?).
- **L'icône d'applaudissement** des hauts faits : dessinée pour la maquette, à refaire proprement.
- **L'image de fond du camp** et la photo de la porte, optimisées dans `assets/ui`.
- **Les ventes privées** côté Shopify ; **les Couronnes à la caisse**.
- **Tranche 2, livrée la nuit du 15/12 sans Uriel** (mig 616), *[mes choix, à relire]* :
  « en ligne » = passé au camp dans les 5 dernières minutes (le camp se relit toutes les 2 min),
  « passés » = dans les 24 h ; les hauts faits = un premier Fragment et les paliers de lieux
  découverts (10, 25, 50, 100, 250, 500, 1000), parmi les Porteurs ; on y lève **la chope** (pas
  d'icône d'applaudissement) ; « nouveaux Porteurs » = premiers Fragments de la semaine ; la tête
  du camp sur la photo du feu de la porte (l'image du porte-étendard n'est pas dans `assets/ui`).
  Pas faits : l'énigme percée en haut fait (trop fréquente telle quelle), « À l'écoute » (prévenu
  quand on t'appelle), les sondages (tranche 3).
