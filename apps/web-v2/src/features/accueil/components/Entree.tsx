/**
 * QUOI     — l'entrée de l'appli, l'onglet Accueil (maquette validée par Uriel, 02/12) : le logo,
 *            « Choisis ton chemin », puis trois portes bord à bord — la Carte, le Campement, le
 *            Codex — chacune sur sa photo, avec son icône, son titre et son sous-titre.
 * POURQUOI — la voie de la découverte, celle de la camaraderie, celle de la culture : l'appli
 *            s'ouvre sur ce choix à chaque fois. Le Campement n'est pas encore ouvert : sa porte reste
 *            fermée sous une gélule « Bientôt », sauf pour l'équipe et ses testeurs qui l'essaient (Uriel, 15/12).
 * ATTENTION — les photos sont celles d'origine, dans `assets/ui/entree-*.webp` ; elles devront se
 *            changer depuis le Hub (voire varier). Le logo brun est recoloré depuis le blanc :
 *            une vraie version brune reste à produire.
 */
import { Link } from 'react-router'
import cartePhoto from '@/assets/ui/entree-carte.webp'
import campementPhoto from '@/assets/ui/entree-campement.webp'
import codexPhoto from '@/assets/ui/entree-codex.webp'
import logo from '@/assets/ui/entree-logo.webp'
import iconeCampement from '@/assets/ui/onglet-campement.svg'
import iconeCarte from '@/assets/ui/onglet-carte.svg'
import iconeCodex from '@/assets/ui/onglet-codex.svg'
import { useMoi } from '@/shared/hooks/useMoi'
import { TEASER_CAMPEMENT } from '@/shared/lib/campement'
import { GeluleBientot } from '@/shared/ui/GeluleBientot'
import styles from './Entree.module.css'

type Porte = {
  titre: string
  mention?: string
  description: string
  photo: string
  icone: string
  vers: string
  reserveAuxAdmins?: true // fermée sous « Bientôt » pour les autres
}

const PORTES: readonly Porte[] = [
  {
    titre: 'La Carte',
    mention: 'Explore',
    description: 'Lieux insolites, histoires oubliées, énigmes.',
    photo: cartePhoto,
    icone: iconeCarte,
    vers: '/carte',
  },
  {
    titre: 'Le Campement',
    description: TEASER_CAMPEMENT,
    photo: campementPhoto,
    icone: iconeCampement,
    vers: '/campement',
    reserveAuxAdmins: true,
  },
  {
    titre: 'Le Codex',
    description: 'Tes Fragments scannés',
    photo: codexPhoto,
    icone: iconeCodex,
    vers: '/codex',
  },
]

export function Entree() {
  const essai = useMoi()?.essaiDuCamp === true
  return (
    <div className={styles.entree}>
      <img className={styles.marque} src={logo} alt="Runes de Chêne, porter l’Histoire" />
      <h1 className={styles.invite}>Choisis ton chemin</h1>
      <ul className={styles.portes}>
        {PORTES.map((p, rang) => (
          <li key={p.titre} className={styles.rang} style={{ '--rang': String(rang) }}>
            {!p.reserveAuxAdmins || essai ? (
              <Link to={p.vers} className={styles.porte} style={{ '--photo': `url("${p.photo}")` }}>
                <Contenu porte={p} />
              </Link>
            ) : (
              <div
                className={styles.porte}
                data-ferme
                aria-disabled="true"
                style={{ '--photo': `url("${p.photo}")` }}
              >
                <Contenu porte={p} />
                <span className={styles.bientot}>
                  <GeluleBientot />
                </span>
              </div>
            )}
          </li>
        ))}
      </ul>
    </div>
  )
}

function Contenu({ porte }: { porte: Porte }) {
  return (
    <>
      <span className={styles.fond} aria-hidden="true" />
      <span className={styles.icone} style={{ '--icone': `url("${porte.icone}")` }} />
      <span className={styles.titre}>
        {porte.titre}
        {porte.mention && <span className={styles.mention}> {porte.mention}</span>}
      </span>
      <span className={styles.description}>{porte.description}</span>
    </>
  )
}
