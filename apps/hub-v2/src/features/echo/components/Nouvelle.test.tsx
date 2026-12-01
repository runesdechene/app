/**
 * QUOI     — « Nouvelle lettre » : les modèles et leurs thèmes, l'aperçu réel, le lien vers l'éditeur.
 */
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { Nouvelle } from './Nouvelle'

function afficher() {
  render(<MemoryRouter><Nouvelle /></MemoryRouter>)
}

const lien = () => screen.getByRole('link', { name: 'Écrire avec ce modèle' })

test('le Fragment est choisi d’abord, dans le thème de la marque, avec son aperçu réel', () => {
  afficher()
  expect(screen.getByRole('radio', { name: /Fragment/ })).toHaveAttribute('aria-checked', 'true')
  expect(screen.getByRole('radio', { name: 'Marque' })).toHaveAttribute('aria-checked', 'true')
  expect(lien()).toHaveAttribute('href', '/echo/ecrire?modele=fragment&palette=marque')
  const apercu = screen.getByTitle('Aperçu : Fragment')
  expect(apercu.getAttribute('srcdoc')).toContain('HÉCATE')
  expect(apercu).toHaveAttribute('sandbox', '')
})

test('choisir un autre thème change l’aperçu et le lien', async () => {
  afficher()
  const avant = screen.getByTitle('Aperçu : Fragment').getAttribute('srcdoc')
  await userEvent.click(screen.getByRole('radio', { name: 'Hiver' }))
  expect(lien()).toHaveAttribute('href', '/echo/ecrire?modele=fragment&palette=hiver')
  expect(screen.getByTitle('Aperçu : Fragment').getAttribute('srcdoc')).not.toBe(avant)
})

test('un autre modèle change l’aperçu', async () => {
  afficher()
  await userEvent.click(screen.getByRole('radio', { name: /Carnet de route/ }))
  expect(lien()).toHaveAttribute('href', '/echo/ecrire?modele=carnet&palette=marque')
  expect(screen.getByTitle('Aperçu : Carnet de route').getAttribute('srcdoc')).toContain('SUR LA ROUTE')
})

test('la lettre simple n’a pas de thème : le choix n’est pas proposé', async () => {
  afficher()
  await userEvent.click(screen.getByRole('radio', { name: /Lettre simple/ }))
  expect(screen.queryByRole('radiogroup', { name: 'Le thème' })).not.toBeInTheDocument()
  expect(lien()).toHaveAttribute('href', '/echo/ecrire?modele=lettre&palette=marque')
})

test('chaque thème est proposé', () => {
  afficher()
  for (const nom of ['Marque', 'Hiver', 'Printemps', 'Été', 'Automne']) expect(screen.getByRole('radio', { name: nom })).toBeInTheDocument()
})
