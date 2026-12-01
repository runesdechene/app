// L'ouverture : sa première lettre dans un carré de la couleur de rupture, puis le corps de la lettre.
// La lettrine reste du texte (elle dépend du prénom) : à empattements, car les messageries ignorent Bebas.

import { Column, Row, Section, Text } from '@react-email/components';
import { useContext } from 'react';
import { ALEGREYA, Paragraphes, personnaliser, styleCorps, useEncre, VersionTexte, Zone } from './encre';

export function Lettrine({ ouverture, corps }: { ouverture: string; corps: string }) {
  const { couleurs: c, destinataire } = useEncre();
  // Le prénom se pose AVANT de détacher la première lettre : sinon « {prénom} » est coupé après son accolade.
  const texte = personnaliser(ouverture, destinataire);
  const premiere = texte.slice(0, 1);
  // En texte seul, pas de lettrine : détachée, elle coupait le premier mot (« E », puis « xplorateur »).
  if (useContext(VersionTexte)) {
    return (
      <>
        <Text>{texte}</Text>
        <Paragraphes nom="corps" valeur={corps} style={styleCorps(c.texte)} />
      </>
    );
  }
  return (
    <Section style={{ padding: '40px 48px 0' }}>
      <Row>
        <Column
          width="84"
          height="84"
          align="center"
          valign="middle"
          style={{ backgroundColor: c.rupture, fontFamily: ALEGREYA, fontSize: '60px', lineHeight: '72px', color: c.titres }}
        >
          {premiere}
        </Column>
        <Column style={{ paddingLeft: '18px', verticalAlign: 'top' }}>
          <Text style={{ fontFamily: ALEGREYA, fontWeight: 500, fontSize: '20px', lineHeight: '32px', color: c.texte, margin: 0 }}>
            <Zone nom="ouverture" valeur={texte.slice(1)} avant={premiere} />
          </Text>
        </Column>
      </Row>
      <Section style={{ paddingTop: '16px' }}>
        <Paragraphes nom="corps" valeur={corps} style={styleCorps(c.texte)} />
      </Section>
    </Section>
  );
}
