// La lettre simple : un message qui se lit comme écrit à la main. Une image au plus, ni police, ni couleur, un seul lien
// vers la boutique — pour viser la boîte principale plutôt que « Promotions » (Uriel, 01/12/2026).

import { Body, Head, Html, Img, Link, Section, Text } from '@react-email/components';
import type { CSSProperties } from 'react';
import { FournisseurEncre, Paragraphes, Zone } from '../briques/encre';
import { deduireCouleurs } from '../couleurs';
import type { ContenuSimple, ProprietesModele } from '../types';

const texte: CSSProperties = { fontSize: '16px', lineHeight: '1.6', margin: '0 0 16px' };
const pied: CSSProperties = { fontSize: '12px', lineHeight: '1.6', color: '#6b6b6b', margin: '32px 0 0' };

export function Simple({ contenu, couleurs, destinataire, edition }: ProprietesModele<ContenuSimple>) {
  const lettre = (
    <Section style={{ maxWidth: '600px', margin: 0, padding: '0 4px' }}>
      {contenu.photo && (
        <Img src={contenu.photo} alt="" width="600" data-zone="photo" style={{ display: 'block', width: '100%', height: 'auto', margin: '0 0 24px' }} />
      )}
      <Paragraphes nom="corps" valeur={contenu.corps} style={texte} />
      <Text style={texte}>
        <Link href={contenu.appel.lien} data-zone="appel.lien" style={{ textDecoration: 'underline' }}>
          <Zone nom="appel.texte" valeur={contenu.appel.texte} />
        </Link>
      </Text>
      <Paragraphes nom="salut" valeur={contenu.salut} style={texte} />
      <Text style={pied}>
        Runes de Chêne · 421 chemin de Baudaric, 06390 Contes.{' '}
        <Link href={destinataire?.lienDesabonnement ?? '#'} style={{ color: '#6b6b6b', textDecoration: 'underline' }}>
          Se désabonner
        </Link>
      </Text>
    </Section>
  );
  return (
    <FournisseurEncre value={{ couleurs: deduireCouleurs(couleurs), destinataire, edition, adresse: '', titres: undefined }}>
      {edition ? (
        // Dans le Hub, l'e-mail vit dans la page : le même message, sur une feuille blanche.
        <div style={{ background: '#ffffff', color: '#222222', padding: '32px 24px', fontFamily: 'Arial, sans-serif' }}>{lettre}</div>
      ) : (
        <Html lang="fr">
          <Head />
          <Body style={{ fontFamily: 'Arial, sans-serif' }}>{lettre}</Body>
        </Html>
      )}
    </FournisseurEncre>
  );
}
