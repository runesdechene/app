/**
 * QUOI     — toute variable CSS utilisée dans la V2 doit exister dans tokens.css.
 * POURQUOI — une variable inconnue ne casse rien à la compilation : le navigateur l'ignore et
 *            l'élément perd son style en silence. Stylelint ne le voit pas ; ce test, si.
 * ATTENTION — les variables posées en style inline (ex. '--avatar') sont déclarées dans
 *            PASSED_INLINE : elles viennent du composant, pas des jetons.
 *            Lecture sur disque (node:fs) : Vitest ne livre pas le texte brut d'un .css importé.
 */
/// <reference types="node" />
import { readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { ENCRE, FOND } from '../lib/teinte'

const SRC = path.resolve(import.meta.dirname, '../..')
const PASSED_INLINE = new Set([
  '--avatar',
  '--echelle', // le décor du camp étiré à la largeur de l'écran (Scene)
  '--vue-haut', // le haut de l'écran visible, posé par la Scene pour centrer la tente
  '--halo', // le halo d'un titre des nouvelles, posé dans sa propre règle (Nouvelles)
  '--avatar-lisere', // posées par le parent d'un Avatar : le camp les montre sans liseré, à sa taille
  '--avatar-ombre',
  '--avatar-taille',
  '--motif', // l'illustration d'un Fragment (Panthéon)
  '--k', // le rang d'une carte dans l'éventail du Panthéon
  '--nuance',
  '--mesure',
  '--icone',
  '--glisse',
  '--nombre',
  '--rang',
  '--type',
  '--avant',
  '--voile',
  '--voile-force',
  '--teinte-tag',
  '--teinte-titre',
  '--teinte-sous-titre',
  '--ombre-texte',
  '--ombre-force',
  '--x',
  '--y',
  '--couleur-culture',
  '--icone',
  '--couleur', // la couleur d'une Compagnie (mig 422)
  '--encre-compagnie', // son encre lisible (shared/lib/teinte.ts)
  '--sur-couleur',
  '--n', // la frise des époques : le nombre d'époques, la plage choisie (de, a)
  '--de',
  '--a',
  '--duree', // une page qui se lit seule : le temps de remplir son trait
  '--taille', // la taille d'un tampon photo, posée par la rangée qui le contient
  '--tire', // la visionneuse : la photo tirée vers le bas, et le recul qui en suit
  '--recul',
  '--couleur-collection', // la couleur d'une collection du Codex (codex_collections, 02/11)
  '--part', // la part d'une barre du Codex (portés, scannés)
  '--teinte-collection', // la couleur d'une collection, ou l'ocre (SectionCollection.module.css)
  '--photo', // la photo d'une porte de l'entrée (Entree.module.css)
  '--bord', // le bord gauche du camp, posé par la scène (Scene.module.css)
  '--gris', // combien une tête d'« Autour du feu » a pâli (AutourDuFeu)
  '--pointe', // où la pointe d'une bulle du camp vise la tête touchée (AutourDuFeu)
  '--cadrage', // où se cadre la photo d'une porte (« Partager une découverte »)
  '--teinte', // la couleur d'un insigne de rareté, posée par sa rareté (Insigne.module.css)
  '--vise', // l'objet du décor que vise la bulle du tableau ou du sapin, et le haut de cet objet
  '--haut',
  '--flocon', // la couleur d'un flocon de la neige du camp (Neige.module.css)
])

const cssFiles = readdirSync(SRC, { recursive: true, encoding: 'utf8' })
  .filter((file) => file.endsWith('.css'))
  .map((file) => path.join(SRC, file))

// Les jetons vivent dans le paquet partagé @runes/da (spec Hub V2 §4) : le Hub les lit aussi.
const TOKENS = path.resolve(SRC, '../../../packages/da/tokens.css')
const tokens = readFileSync(TOKENS, 'utf8')
const defined = new Set([...tokens.matchAll(/(--[a-z0-9-]+)\s*:/g)].map((m) => m[1]))

test('les jetons sont lus', () => {
  expect(defined.has('--color-fond')).toBe(true)
})

test('chaque var(--…) utilisée est définie dans tokens.css', () => {
  const unknown: string[] = []
  for (const file of cssFiles) {
    for (const [, name] of readFileSync(file, 'utf8').matchAll(/var\((--[a-z0-9-]+)/g)) {
      if (name && !defined.has(name) && !PASSED_INLINE.has(name)) {
        unknown.push(`${path.relative(SRC, file)} → ${name}`)
      }
    }
  }
  expect(unknown).toEqual([])
})

test('la teinte des Compagnies recopie le fond et l’encre des jetons', () => {
  expect(tokens).toContain(`--color-fond: ${FOND};`)
  expect(tokens).toContain(`--color-encre: ${ENCRE};`)
})
