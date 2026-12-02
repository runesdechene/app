/**
 * QUOI     — « Nouvelle lettre » d'Écho : on choisit un modèle et son thème, la lettre s'affiche telle qu'elle
 *            partira (le moteur de lettres, avec son texte d'exemple), puis on écrit dedans.
 * POURQUOI — Uriel veut voir les modèles et leurs thèmes avant d'écrire, pas un formulaire.
 */
import { Carnet, EXEMPLES, Fragment, Missive, PALETTES, Simple, type Modele } from '@runes/missives'
import { useState, type CSSProperties, type ReactElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { Link } from 'react-router'
import { EnTeteDePage } from '@/shared/ui/EnTeteDePage'
import { adresseDeLEditeur, MODELES, THEMES, type Theme } from '../lib/modeles'
import styles from './Nouvelle.module.css'

/** La lettre d'exemple de ce modèle, dans ce thème. Les couleurs ne servent pas à la lettre simple. */
function lettreD({ modele, theme }: { modele: Modele; theme: Theme }): ReactElement {
  const props = { couleurs: PALETTES[theme], apercu: '' }
  if (modele === 'missive') return <Missive {...props} contenu={EXEMPLES.missive} />
  if (modele === 'fragment') return <Fragment {...props} contenu={EXEMPLES.fragment} />
  if (modele === 'carnet') return <Carnet {...props} contenu={EXEMPLES.carnet} />
  return <Simple {...props} contenu={EXEMPLES.lettre} />
}

export function Nouvelle() {
  const [modele, setModele] = useState<Modele>('fragment')
  const [theme, setTheme] = useState<Theme>('marque')
  const courant = MODELES.find((m) => m.cle === modele)

  return (
    <div className={styles.ecran}>
      <EnTeteDePage surtitre="Écho" titre="Nouvelle lettre" phrase="Choisis un modèle et son thème. La lettre s’affiche telle qu’elle partira." />
      <div className={styles.choix}>
        <div className={styles.reglages}>
          <div>
            <h2 className={styles.rubrique}>Le modèle</h2>
            <div className={styles.modeles} role="radiogroup" aria-label="Le modèle">
              {MODELES.map((m) => (
                <button key={m.cle} type="button" role="radio" aria-checked={m.cle === modele} className={styles.modele} onClick={() => { setModele(m.cle) }}>
                  <span className={styles.nomDuModele}>{m.nom}</span>
                  <span className={styles.detail}>{m.detail}</span>
                </button>
              ))}
            </div>
          </div>
          {courant?.avecThemes && (
            <div>
              <h2 className={styles.rubrique}>Le thème</h2>
              <div className={styles.themes} role="radiogroup" aria-label="Le thème">
                {THEMES.map((t) => (
                  <button key={t.cle} type="button" role="radio" aria-checked={t.cle === theme} className={styles.theme} onClick={() => { setTheme(t.cle) }}>
                    <span className={styles.pastille} style={{ '--fond': PALETTES[t.cle].fond, '--titres': PALETTES[t.cle].titres } as CSSProperties} aria-hidden="true" />
                    {t.nom}
                  </button>
                ))}
              </div>
            </div>
          )}
          <Link className={styles.ecrire} to={adresseDeLEditeur(modele, theme)}>Écrire avec ce modèle</Link>
        </div>
        <div className={styles.apercu}>
          {/* Le moteur rend la lettre comme elle part ; l'iframe l'isole des styles d'Écho et ne lance aucun script. */}
          <iframe className={styles.lettre} title={`Aperçu : ${courant?.nom ?? 'lettre'}`} sandbox="" srcDoc={renderToStaticMarkup(lettreD({ modele, theme }))} />
        </div>
      </div>
    </div>
  )
}
