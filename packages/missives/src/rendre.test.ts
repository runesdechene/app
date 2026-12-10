import { render } from '@react-email/render';
import { createElement } from 'react';
import { Fragment } from './modeles/Fragment';
import { describe, expect, it } from 'vitest';
import { PALETTES, VELIN } from './couleurs';
import { EXEMPLES } from './exemples';
import { rendre } from './rendre';
import type { Lettre } from './types';

const destinataire = { prenom: 'Kelpie', lienDesabonnement: 'https://hub.runesdechene.com/desabonnement?j=abc.def' };
// Les trois modèles mis en forme ; la lettre simple, sans titre, a son test plus bas.
const lettres: Exclude<Lettre, { modele: 'lettre' }>[] = [
  { modele: 'missive', contenu: EXEMPLES.missive },
  { modele: 'fragment', contenu: EXEMPLES.fragment },
  { modele: 'carnet', contenu: EXEMPLES.carnet },
];

function envoi(lettre: Lettre) {
  return { ...lettre, couleurs: PALETTES.hiver, apercu: 'Ce qui se prépare à l’atelier' };
}

describe.each(lettres)('rendre($modele)', (lettre) => {
  it('porte le titre, le désabonnement et la ligne d’aperçu', async () => {
    const { html, texte } = await rendre(envoi(lettre), destinataire);
    expect(html).toContain(lettre.contenu.titre);
    expect(html).toContain(destinataire.lienDesabonnement);
    expect(html).toContain('Ce qui se prépare à l’atelier');
    expect(texte).toContain(lettre.contenu.titre);
  });

  it('n’a aucune italique', async () => {
    const { html } = await rendre(envoi(lettre), destinataire);
    expect(html).not.toMatch(/font-style:\s*italic/);
    expect(html).not.toMatch(/<(em|i)[ >]/);
  });

  it('tient dans 600 px avec un titre de 90 caractères et une nouvelle de 2 000', async () => {
    const long = {
      ...lettre,
      contenu: { ...lettre.contenu, titre: 'T'.repeat(90), corps: 'Mot '.repeat(500) },
    } as Lettre;
    const { html } = await rendre(envoi(long), destinataire);
    expect(html).toContain('max-width:600px');
    const largeurs = [...html.matchAll(/(?:width[:=]"?)(\d+)/g)].map((m) => Number(m[1]));
    expect(Math.max(...largeurs)).toBeLessThanOrEqual(600);
  });
});

describe('le prénom', () => {
  it('salue par le prénom', async () => {
    const { html } = await rendre(envoi(lettres[0]!), destinataire);
    expect(html).toContain('alut Kelpie');
  });

  it('salue « Explorateur » sans prénom, jamais « Salut , »', async () => {
    const { html } = await rendre(envoi(lettres[0]!), { ...destinataire, prenom: null });
    expect(html).toContain('alut Explorateur');
    expect(html).not.toContain('{prénom}');
  });
});

describe('la page autour de la lettre', () => {
  it('reste neutre : la couleur du thème ne remplit que la colonne de 600 px', async () => {
    const { html } = await rendre(envoi(lettres[0]!), destinataire);
    const body = /<body[^>]*style="([^"]*)"/.exec(html)?.[1] ?? '';
    expect(body).not.toContain(PALETTES.hiver.fond);
    expect(html).toMatch(new RegExp(`max-width:600px[^"]*background-color:${PALETTES.hiver.fond}|background-color:${PALETTES.hiver.fond}[^"]*max-width:600px`));
  });
});

describe('la couleur autour de la lettre', () => {
  it('se règle dans le brouillon', async () => {
    const { html } = await rendre({ ...envoi(lettres[0]!), couleurs: { ...PALETTES.hiver, autour: '#d9d2c3' } }, destinataire);
    expect(html).toContain('background-color:#d9d2c3');
    expect(html).not.toContain('background-color:#ece5d8');
  });

  it('sans réglage, c’est le vélin', async () => {
    const { html } = await rendre(envoi(lettres[0]!), destinataire);
    expect(html).toContain(`background-color:${VELIN}`);
  });
});

describe('le lien {questionnaire}', () => {
  const lettre: Lettre = {
    modele: 'missive',
    contenu: { ...EXEMPLES.missive, rupture: { ...EXEMPLES.missive.rupture, appel: { texte: 'Les Celtes', lien: '{questionnaire}?epoque=celtes' } } },
  };

  it('devient le lien de chaque personne, l’époque derrière', async () => {
    const kelpie = { ...destinataire, lienQuestionnaire: 'https://hub.runesdechene.com/qui-es-tu?j=kelpie.sig' };
    const brann = { ...destinataire, lienQuestionnaire: 'https://hub.runesdechene.com/qui-es-tu?j=brann.sig' };
    const [a, b] = await Promise.all([rendre(envoi(lettre), kelpie), rendre(envoi(lettre), brann)]);
    expect(a.html).toContain('https://hub.runesdechene.com/qui-es-tu?j=kelpie.sig&amp;epoque=celtes');
    expect(a.texte).toContain('https://hub.runesdechene.com/qui-es-tu?j=kelpie.sig&epoque=celtes');
    expect(a.html).not.toContain('brann.sig');
    expect(b.html).toContain('j=brann.sig');
    expect(a.html).not.toContain('{questionnaire}');
  });

  it('sans lien personnel, mène à la page sans jeton', async () => {
    const { html } = await rendre(envoi(lettre), destinataire);
    expect(html).toContain('https://hub.runesdechene.com/qui-es-tu?epoque=celtes');
  });
});

describe('ce qu’on écrit arrive tel quel', () => {
  const lettre = (champs: object) => envoi({ modele: 'fragment', contenu: { ...EXEMPLES.fragment, ...champs } });

  it('remplace le prénom même quand il ouvre la lettre, sous la lettrine', async () => {
    const { html, texte } = await rendre(lettre({ ouverture: '{prénom}, il donna aux dieux.' }), destinataire);
    expect(html).not.toContain('prénom}');
    expect(html).toMatch(/>K<\/td>/);
    expect(texte).toContain('elpie, il donna aux dieux.');
  });

  it('garde les sauts de ligne du corps, comme dans l’éditeur', async () => {
    const { texte } = await rendre(lettre({ corps: 'Un.\nDeux.\n\nTrois.' }), destinataire);
    expect(texte).toContain('Un.\nDeux.\n\nTrois.');
  });
});

describe('un lien écrit dans le corps', () => {
  it('[texte](https://…) devient un lien ; la version texte garde l’adresse', async () => {
    const corps = 'Tu le découvriras [ici](https://runesdechene.com/products/polo), {prénom}.\n[javascript](javascript:alert(1)) reste du texte.';
    const { html, texte } = await rendre(envoi({ modele: 'fragment', contenu: { ...EXEMPLES.fragment, corps } }), destinataire);
    expect(html).toMatch(/<a[^>]*href="https:\/\/runesdechene.com\/products\/polo"[^>]*>ici<\/a>/);
    expect(html).not.toContain('href="javascript');
    expect(texte).toContain('runesdechene.com/products/polo');
    expect(texte).toContain('elpie.');
  });
});

describe('un lien dont on efface le texte', () => {
  it('ne part pas, même invisible', async () => {
    const contenu = { ...EXEMPLES.fragment, histoire: { texte: ' ', lien: 'https://exemple.fr/histoire' } };
    const { html, texte } = await rendre(envoi({ modele: 'fragment', contenu }), destinataire);
    expect(html + texte).not.toContain('exemple.fr/histoire');
  });
});


describe('la lettre simple se lit comme un message écrit à la main', () => {
  it('sans aucune image ni police : un lien pour découvrir, un pour se désabonner', async () => {
    const { html, texte } = await rendre(
      { modele: 'lettre', couleurs: PALETTES.marque, apercu: '', contenu: { corps: 'Salut {prénom},\n\nVoici Loki.', appel: { texte: 'Viens le découvrir', lien: 'https://runesdechene.com/collections/loki' }, salut: 'À bientôt,\nUriel' } },
      { prenom: 'Ana', lienDesabonnement: 'https://hub.test/desabonnement' },
    );
    expect(html).not.toMatch(/<img|@font-face|background-color/);
    expect([...html.matchAll(/href="([^"]+)"/g)].map((m) => m[1])).toEqual(['https://runesdechene.com/collections/loki', 'https://hub.test/desabonnement']);
    expect(texte).toContain('Salut Ana,');
  });
});

describe('un Fragment n’a rien de commercial', () => {
  it('ni bande, ni produit, ni prix, ni bouton d’achat : la photo, le texte et le lien de l’histoire demeurent', async () => {
    const { html, texte } = await rendre({ modele: 'fragment', contenu: EXEMPLES.fragment, couleurs: PALETTES.hiver, apercu: '' }, destinataire);
    expect(html + texte).not.toMatch(/€|CHOISIR|PORTER|DROP/);
    expect(html).not.toContain(`background-color:${PALETTES.hiver.rupture};padding`);
    expect(html).not.toMatch(/sweat-pourpre|tshirt-lavande/);
    expect(html).toContain(EXEMPLES.fragment.photo.url);
    expect(html).toContain(EXEMPLES.fragment.histoire.texte);
  });

  it('l’éditeur n’offre aucune zone de vente à écrire', async () => {
    const html = await render(createElement(Fragment, { contenu: EXEMPLES.fragment, couleurs: PALETTES.hiver, apercu: '', edition: { onChange: () => {} } }));
    expect(html).not.toMatch(/data-zone="(rupture|pieces|autresCoupes|appel)/);
  });
});

it('la lettre simple porte au plus une image : la sienne, qu’on remplace en la touchant dans le Hub', async () => {
  const contenu = { ...EXEMPLES.lettre, photo: 'https://img.test/loki.jpg' };
  const { html } = await rendre({ modele: 'lettre', couleurs: PALETTES.marque, apercu: '', contenu }, destinataire);
  expect(html.match(/<img/g)).toHaveLength(1);
  expect(html).toContain('data-zone="photo"');
});
