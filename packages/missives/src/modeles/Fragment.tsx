// Le Fragment : un nouveau dessin et son histoire. Rien qui vende : ni bande, ni pièces, ni prix, ni bouton d'achat
// (Uriel, 01/12/2026 : « on retire ce qui fait commercial, on épure »).

import { Link, Section } from '@react-email/components';
import { Cadre } from '../briques/Cadre';
import { styleRubrique, useEncre, Zone } from '../briques/encre';
import { EnTete, Planche } from '../briques/EnTete';
import { Lettrine } from '../briques/Lettrine';
import { Signature } from '../briques/Signature';
import type { ContenuFragment, ProprietesModele } from '../types';

export function Fragment({ contenu, couleurs, apercu, destinataire, edition }: ProprietesModele<ContenuFragment>) {
  return (
    <Cadre couleurs={couleurs} apercu={apercu} destinataire={destinataire} edition={edition} titres={contenu.titresEnImages}>
      <EnTete enTete={contenu.enTete} titre={contenu.titre} sousTitre={contenu.sousTitre} taille={176} />
      <Planche photo={contenu.photo} />
      <Lettrine ouverture={contenu.ouverture} corps={contenu.corps} />
      <Histoire histoire={contenu.histoire} />
      <Signature />
    </Cadre>
  );
}

function Histoire({ histoire }: { histoire: ContenuFragment['histoire'] }) {
  const { couleurs: c, edition } = useEncre();
  if (!edition && !histoire.texte.trim()) return null;
  return (
    <Section style={{ padding: '14px 48px 0' }}>
      <Link href={histoire.lien} data-zone="histoire.lien" style={{ ...styleRubrique(c.titres, 14), textDecoration: 'underline' }}>
        <Zone nom="histoire.texte" valeur={histoire.texte} />
      </Link>
    </Section>
  );
}
