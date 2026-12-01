// Ce qu'un filtre de messagerie lit, et qu'on ne voit pas à l'écran (essai classé en spam par Gmail, 01/12/2026).
import { describe, expect, it } from 'vitest';
import { PALETTES } from './couleurs';
import { EXEMPLES } from './exemples';
import { rendre } from './rendre';

const STOCKAGE = 'https://ukpapqssgsxirsgmcvof.supabase.co/storage/v1/object/public/missives/';
const image = (nom: string) => ({ src: `${STOCKAGE}${nom}.png`, largeur: 250, hauteur: 40 });
const contenu = {
  ...EXEMPLES.fragment,
  ouverture: '{prénom}, tu crois peut-être le connaître.',
  photo: { ...EXEMPLES.fragment.photo, url: `${STOCKAGE}photo.jpg` },
  titresEnImages: { titre: image('titre') },
};
const rendue = () =>
  rendre({ modele: 'fragment', contenu, couleurs: PALETTES.hiver, apercu: 'La ligne d’aperçu' }, { prenom: null, lienDesabonnement: 'https://x' });

describe('ce que lit un filtre', () => {
  it('la ligne d’aperçu est là, sans bourrage de caractères invisibles', async () => {
    const { html } = await rendue();
    expect(html).toContain('La ligne d’aperçu');
    expect(html).not.toMatch(/[​-‏﻿]/);
  });

  it('la version texte dit la même chose : mots entiers, titre et lien de l’histoire', async () => {
    const { texte } = await rendue();
    expect(texte).toContain('Explorateur, tu crois peut-être le connaître.');
    expect(texte.toUpperCase()).toContain('HÉCATE');
    expect(texte).toContain(EXEMPLES.fragment.histoire.texte);
    expect(texte).not.toContain('La ligne d’aperçu');
  });

  it('le lien de l’histoire est un vrai lien en texte, jamais une image', async () => {
    const { html } = await rendue();
    expect(html).not.toContain('histoire.png');
    expect(html).toContain(EXEMPLES.fragment.histoire.texte);
  });

  it('les images déposées passent par notre domaine', async () => {
    const { html } = await rendue();
    expect(html).not.toContain('supabase.co');
    expect(html).toContain('https://hub.runesdechene.com/lettre-images/photo.jpg');
    expect(html).toContain('https://hub.runesdechene.com/lettre-images/titre.png');
  });
});
