import { MENU, ONGLETS } from './menu'

test('chaque adresse du menu est unique', () => {
  const chemins = MENU.flatMap((d) => d.liens.map((l) => l.chemin))
  expect(new Set(chemins).size).toBe(chemins.length)
})

test('le menu suit les domaines de la spec', () => {
  expect(MENU.map((d) => d.titre)).toEqual([null, 'Communauté', 'Le jeu', 'Fragments et boutique', 'Écho', 'Parler aux joueurs', 'Réglages'])
})

test('Écho a une seule entrée dans le menu du Hub : le reste est dans son propre menu', () => {
  expect(MENU.find((d) => d.titre === 'Écho')?.liens).toEqual([{ libelle: 'Écho', chemin: '/echo' }])
})

test('chaque onglet du téléphone mène à une adresse du menu', () => {
  const chemins = new Set(MENU.flatMap((d) => d.liens.map((l) => l.chemin)))
  for (const onglet of ONGLETS) expect(chemins.has(onglet.chemin)).toBe(true)
})
