# components — l'affichage de la zone Messages

Les composants visibles de la zone, chacun avec son `.module.css`. Ils n'appellent jamais
Supabase (ESLint le refuse) : les données arrivent par `../hooks/`, qui passe par `../api/`.

- `MessagesScreen` — les deux onglets : La communauté, Les Murmures.
- `Registre` — un canal à la fois : ses messages, la barre pour y écrire.
- `LigneMessage` — un message du Registre, ses « @Nom », ses cœurs (un par personne ; double toucher, survol sur PC ; qui a aimé).
- `LignePassage` — dans le Registre, qui a rejoint EXPLORE (les arrivées d'affilée en une ligne) et la bienvenue.
- `ListeMurmures` — les correspondants, le sceau sur ce qui n'est pas lu.
- `Conversation` — une conversation de Murmures, sans bulles.
- `FeuilleMessage` — modifier son message (15 minutes) ou le retirer, au Registre comme aux Murmures.
- `BarreEcrire` — la barre pour écrire, partagée par le Registre et les Murmures.
- `ListeMentions` — les Explorateurs à mentionner quand on tape « @ ».
- `PhotoEnGrand` — la photo d'un message en plein écran (`?photo=<id>`), refermée par le retour arrière.
- `Menu.module.css` — le style du menu des mentions.
