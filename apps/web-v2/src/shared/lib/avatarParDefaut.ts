/**
 * QUOI     — l'avatar de qui n'a pas de photo (Uriel, 20/12) : « lui », « elle » ou le corbeau, sur un
 *            fond tiré de la première lettre du nom (sept couleurs, pas de marron).
 * POURQUOI — le prénom dit le plus souvent lequel ; dans le doute, le corbeau, qui va à tous.
 * ATTENTION — shortcut: une liste courte de prénoms courants, pas celle de l'INSEE ; à remplacer par
 *            la liste de l'INSEE (et le choix « f » de `users.title_gender`, quand les RPC le rendront).
 */
export type Motif = 'lui' | 'elle' | 'corbeau'

const ELLES = new Set(
  `alice amandine amelie anais anna anne annie audrey aurelie aurore axelle beatrice berenice brigitte
  camille capucine carla caroline catherine cecile celine chantal charlotte chloe christine claire
  clara claudine clemence coralie corinne delphine diane dominique elise elodie eloise elsa emilie
  emma estelle eva eve fabienne fanny florence gabrielle genevieve helene ines irene isabelle jade
  jeanne josephine julia julie juliette justine karine lea leila lena lina lisa louise lucie luna
  lydie madeleine manon margaux margot marie marine marion martine mathilde maud melanie melissa
  monique morgane nadia nathalie nina noemie oceane ophelie pascale pauline rose sabine sandrine
  sarah severine solene sophie stephanie suzanne sylvie valerie vanessa veronique victoire
  virginie yasmine yvonne zoe agathe albane apolline astrid blanche clothilde constance eleonore
  heloise hortense iris louna maelle mila romane salome sixtine thais violette`.split(/\s+/),
)

const EUX = new Set(
  `adam adrien alain alexandre alexis antoine arnaud arthur aurelien baptiste benjamin benoit
  bernard bruno cedric charles christian christophe clement corentin cyril damien daniel david
  denis didier dimitri dominique edouard emmanuel eric etienne fabien fabrice florian francois
  frederic gabriel gael gauthier gautier georges gerard gilles gregoire guillaume henri hugo jacques
  jean jerome joel jonathan jordan joseph julien kevin laurent leo leon loic louis luc lucas
  marc martin mathieu matheo mathis maxime michel nathan nicolas noah olivier pascal patrick paul
  philippe pierre quentin raphael remi remy renaud richard robin romain samuel sebastien simon
  stephane sylvain theo thibault thomas tom tristan valentin victor vincent xavier yann yves yvan
  tugdual gwenael erwan ronan yannick killian enzo axel bastien elouan gaspard hector jules lucien
  marius octave raoul timothee`.split(/\s+/),
)

const COULEURS = 7

// Le premier mot du nom, sans accent ni majuscule : « Rémy Martin » → « remy ».
function prenom(nom: string) {
  return (nom.trim().split(/[\s-]/)[0] ?? '')
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
}

export function motifDe(nom: string): Motif {
  const p = prenom(nom)
  if (ELLES.has(p) && !EUX.has(p)) return 'elle'
  if (EUX.has(p) && !ELLES.has(p)) return 'lui'
  return 'corbeau'
}

// 1 à 7, d'après la première lettre : le même nom garde toujours la même couleur.
export function fondDe(nom: string) {
  const lettre = prenom(nom).charCodeAt(0) || 0
  return (lettre % COULEURS) + 1
}
