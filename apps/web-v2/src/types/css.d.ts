/**
 * QUOI     — déclare les variables CSS que les composants passent en style inline.
 * POURQUOI — sans elle, TypeScript refuse '--nuance' ; un cast serait une rustine. Seules les
 *            variables listées ici peuvent passer en style inline.
 */
import 'react'

declare module 'react' {
  interface CSSProperties {
    '--avatar'?: string
    '--nuance'?: string
    '--mesure'?: string
    '--icone'?: string
    '--glisse'?: string // un message du Registre glissé vers la gauche pour y répondre
    '--photo'?: string // la photo d'une porte de l'entrée
    '--cadrage'?: string // où la photo d'une porte se cadre (« Partager une découverte »)
    '--nombre'?: string
    '--rang'?: string
    '--couleur'?: string // la couleur d'une Compagnie (gélule, message, fiche — mig 422)
    '--couleur-collection'?: string // la couleur d'une collection du Codex (02/11)
    '--part'?: string // la part d'une barre du Codex (portés, scannés)
    '--encre-compagnie'?: string // son encre lisible sur le parchemin (shared/lib/teinte.ts)
    '--sur-couleur'?: string // la lettre posée sur sa couleur (l'initiale de l'avatar)
    '--type'?: string // la couleur d'un type de lieu (le badge de la fiche)
    '--avant'?: string // la jauge du niveau avant une découverte (elle se remplit jusqu'à --mesure)
    // La bannière de la boutique : les couleurs réglées dans le Hub, bannière par bannière.
    '--voile'?: string
    '--voile-force'?: string
    '--teinte-tag'?: string
    '--teinte-titre'?: string
    '--teinte-sous-titre'?: string
    '--ombre-texte'?: string
    '--ombre-force'?: string
    // Une énigme touchée : l'endroit du doigt (le sceau y pivote) et la couleur de sa culture.
    '--x'?: string
    '--pointe'?: string
    '--y'?: string
    '--couleur-culture'?: string
    // La frise des époques : le nombre d'époques et la plage choisie (rangs de la première et de la dernière).
    '--n'?: string
    '--de'?: string
    '--a'?: string
    '--icone'?: string // l'icône d'une culture, en masque peint à sa couleur
    '--motif'?: string // l'illustration d'un Fragment, sur une carte du Panthéon
    '--k'?: string // le rang d'une carte dans l'éventail du Panthéon, depuis le milieu
    '--duree'?: string // le temps d'une page qui se lit seule (le trait se remplit)
    '--gauche'?: string // un flocon de la neige du camp : sa place,
    '--taille'?: string // sa taille,
    '--retard'?: string // et son décalage dans la chute
    '--gris'?: string // combien une tête d'« Autour du feu » a pâli (24 à 48 h)
  }
}
