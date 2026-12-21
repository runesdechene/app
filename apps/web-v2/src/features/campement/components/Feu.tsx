/**
 * QUOI     — le feu du camp au téléphone, posé sur le décor figé : quatre flammes, trois volutes de
 *            fumée, six étincelles (les formes du décor, scripts/decor-fige.py les en retire).
 * POURQUOI — chaque morceau est un élément à part qui ne bouge que par transform et opacité : la carte
 *            graphique l'anime sans rien redessiner. Le feu en image SVG animée saccadait au
 *            défilement (Uriel, 21/12).
 * ATTENTION — coordonnées du décor (780 × 320) : la boîte du feu va de 118 à 218 en x, de 60 à 290 en y.
 */
import styles from './Feu.module.css'

const FLAMMES = [
  [
    '#cf7350',
    'M-25 0C-32 -16 -22 -25 -19 -38C-13 -33 -11 -28 -11 -23C-9 -40 -1 -50 2 -66C13 -53 11 -41 14 -31C17 -35 18 -39 18 -44C29 -29 31 -13 24 0Z',
  ],
  [
    '#e59f5d',
    'M-18 0C-23 -12 -15 -19 -13 -28C-8 -25 -7 -20 -7 -16C-5 -29 0 -37 2 -48C10 -37 8 -28 10 -21C13 -24 13 -27 14 -31C21 -19 22 -9 17 0Z',
  ],
  [
    '#f6cd84',
    'M-12 0C-15 -9 -9 -14 -7 -21C-4 -18 -3 -14 -3 -11C-1 -20 1 -25 2 -33C8 -24 7 -17 8 -12C10 -14 10 -16 11 -19C15 -11 15 -5 11 0Z',
  ],
  ['#fff4da', 'M-6 0C-8 -7 -2 -11 1 -19C5 -12 9 -7 6 0Z'],
]

const FUMEE = [
  ['5', 'M168 196C160 184 176 174 168 160C161 148 175 138 169 124'],
  ['4', 'M170 196C179 184 163 172 172 158C179 146 165 136 172 120'],
  ['3.5', 'M167 196C163 182 172 172 166 158C161 146 170 134 164 122'],
]

// La dérive de chaque étincelle en montant ; sa place et sa taille sont dans Feu.module.css.
const DERIVES = [-16, 14, -6, 22, 8, -20]

export function Feu() {
  return (
    <div className={styles.feu} aria-hidden="true">
      {FUMEE.map(([epaisseur, d]) => (
        <svg key={d} className={styles.volute} viewBox="150 110 40 90">
          <path d={d} strokeWidth={epaisseur} />
        </svg>
      ))}
      {FLAMMES.map(([couleur, d]) => (
        <svg key={d} className={styles.flamme} viewBox="-34 -68 68 70">
          <path d={d} fill={couleur} />
        </svg>
      ))}
      {DERIVES.map((derive) => (
        <i key={derive} className={styles.etincelle} style={{ '--x': `${String(derive)}px` }} />
      ))}
    </div>
  )
}
