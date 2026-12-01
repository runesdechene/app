import { EXEMPLES } from '@runes/missives'
import { liensDe } from './liens'

test('un lien dont le texte est vidé ne part pas : il quitte le panneau', () => {
  const contenu = { ...EXEMPLES.fragment, histoire: { texte: '', lien: 'https://app.runesdechene.com' } }
  expect(liensDe({ modele: 'fragment', contenu }).map((l) => l.zone)).toEqual(['appel.lien'])
})
