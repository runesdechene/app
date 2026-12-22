/**
 * QUOI     — le tableau de quêtes, ouvert depuis le second paysage du camp (maquette « Tour du feu »,
 *            20/12) : une bulle de parchemin dont la pointe descend vers le tableau. Les quêtes en
 *            cours (la marque épinglée en haut), mon bilan à faire en tête, « Lancer ma quête ».
 *            Toucher une quête ouvre sa feuille ; « Archives » montre les quêtes passées.
 * POURQUOI — une seule bulle, plusieurs vues : le tableau, une quête, ma quête, les archives.
 * ATTENTION — « écrire » ouvre le Registre du camp, « @Nom » déjà écrit (`?mention`), comme les nouvelles.
 *            Posée dans la racine des feuilles : le voile couvre toute l'appli, comme sur la maquette.
 */
import { useContext, useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { useSearchParams } from 'react-router'
import ecrire from '@/assets/ui/onglet-messages.svg'
import { useSurOrdinateur } from '@/shared/hooks/useSurOrdinateur'
import { aLaTaille } from '@/shared/lib/image'
import { RacineDesFeuilles } from '@/shared/ui/racineDesFeuilles'
import type { Quete } from '../api/quetes'
import { useGestesDesQuetes, useTableau } from '../hooks/useQuetes'
import { signature } from '../lib/quetes'
import { ArchivesDesQuetes } from './ArchivesDesQuetes'
import { FeuilleDeQuete } from './FeuilleDeQuete'
import { MaQuete } from './MaQuete'
import { REGISTRE } from './TchatDuFeu'
import { Visage } from './Visage'
import styles from './Tableau.module.css'

type Vue =
  | { nom: 'tableau' }
  | { nom: 'quete'; quete: Quete }
  | { nom: 'ma-quete'; quete: Quete | null }
  | { nom: 'archives' }

// `quete` : ouverte d'emblée sur sa feuille, depuis les nouvelles.
export function Tableau({ quete, onFermer }: { quete: Quete | null; onFermer: () => void }) {
  const tableau = useTableau()
  const [vue, setVue] = useState<Vue>(quete ? { nom: 'quete', quete } : { nom: 'tableau' })
  const [adresse, setAdresse] = useSearchParams()
  const racine = useContext(RacineDesFeuilles)
  const surOrdinateur = useSurOrdinateur()
  const revenir = () => {
    setVue({ nom: 'tableau' })
  }
  const ecrireA = (q: Quete) => {
    setAdresse({ tchat: REGISTRE, mention: q.auteur.id })
  }

  useEffect(() => {
    const surTouche = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onFermer()
    }
    document.addEventListener('keydown', surTouche)
    return () => {
      document.removeEventListener('keydown', surTouche)
    }
  }, [onFermer])

  // Ma quête (pas celles que je pose pour la marque) : le bouton la modifie au lieu d'en lancer une autre.
  const mienne = tableau?.quetes.find((q) => q.mienne && !q.marque) ?? null
  // La quête de la marque, avec ou sans photo, s'épingle au-dessus de la liste, qui défile seule (maquette).
  const epinglees = tableau?.quetes.filter((q) => q.marque) ?? []
  const quetes = tableau?.quetes.filter((q) => !q.marque) ?? []
  const ligne = (q: Quete) => (
    <Ligne
      key={q.id}
      quete={q}
      onLire={() => {
        setVue({ nom: 'quete', quete: q })
      }}
      onEcrire={() => {
        ecrireA(q)
      }}
    />
  )
  // Au téléphone, le tchat ouvert passe devant : la bulle attend, cachée, qu'on en revienne. Sur
  // ordinateur, il vit à côté du camp : la bulle reste (22/12, `?tchat` cachait la tente et le tableau).
  if (!surOrdinateur && adresse.has('tchat')) return null
  const bulle = (
    <>
      <div className={styles.voile} onClick={onFermer} />
      <section
        className={styles.bulle}
        role="dialog"
        aria-label="Le tableau de quêtes"
        data-vue={vue.nom}
      >
        {/* Le contenu défile dans la bulle ; la pointe, dehors, reste visible. */}
        <div className={styles.defile}>
          {vue.nom === 'quete' && (
            <FeuilleDeQuete
              // La quête relue : « J'en suis » et les mots changent pendant qu'on la regarde.
              quete={tableau?.quetes.find((q) => q.id === vue.quete.id) ?? vue.quete}
              onRetour={revenir}
              onModifier={() => {
                setVue({ nom: 'ma-quete', quete: vue.quete })
              }}
            />
          )}
          {vue.nom === 'ma-quete' && <MaQuete quete={vue.quete} onRetour={revenir} />}
          {vue.nom === 'archives' && <ArchivesDesQuetes onRetour={revenir} />}
          {vue.nom === 'tableau' && (
            <>
              <header className={styles.entete}>
                <h2 className={styles.titre}>Tableau de Quêtes</h2>
                <p className={styles.sousTitre}>Entre Porteurs, on s’entraide et on se motive</p>
                <button
                  type="button"
                  className={styles.versArchives}
                  onClick={() => {
                    setVue({ nom: 'archives' })
                  }}
                >
                  Archives
                </button>
              </header>
              {epinglees.length > 0 && <ul className={styles.epinglees}>{epinglees.map(ligne)}</ul>}
              <ul className={styles.liste}>
                {tableau?.bilan && (
                  <Bilan
                    quete={tableau.bilan}
                    onFait={() => {
                      setVue({ nom: 'archives' })
                    }}
                  />
                )}
                {quetes.map(ligne)}
              </ul>
              <button
                type="button"
                className={styles.lancer}
                onClick={() => {
                  setVue({ nom: 'ma-quete', quete: mienne })
                }}
              >
                {mienne ? 'Modifier ma quête' : 'Lancer ma quête'}
              </button>
            </>
          )}
        </div>
      </section>
    </>
  )
  return racine ? createPortal(bulle, racine) : bulle
}

function Ligne({
  quete: q,
  onLire,
  onEcrire,
}: {
  quete: Quete
  onLire: () => void
  onEcrire: () => void
}) {
  return (
    <li
      className={styles.ligne}
      data-photo={q.photo ? true : undefined}
      data-marque={q.marque || undefined}
      data-mienne={q.mienne || undefined}
    >
      {q.photo && <img className={styles.fond} src={aLaTaille(q.photo, 720)} alt="" />}
      <span className={styles.visage}>
        <Visage quete={q} />
      </span>
      <div className={styles.texte}>
        <b className={styles.nom}>
          <button type="button" className={styles.lire} onClick={onLire}>
            {q.titre}
          </button>
        </b>
        <span className={styles.signature}>{signature(q)}</span>
      </div>
      {!q.mienne && (
        <button
          type="button"
          className={styles.ecrire}
          aria-label={`Écrire à ${q.auteur.nom}`}
          onClick={onEcrire}
        >
          <i className={styles.picto} style={{ '--icone': `url("${ecrire}")` }} />
        </button>
      )}
    </li>
  )
}

function Bilan({ quete: q, onFait }: { quete: Quete; onFait: () => void }) {
  const { bilan } = useGestesDesQuetes()
  const repondre = (issue: 'reussie' | 'echouee') => {
    bilan.mutate({ id: q.id, issue }, { onSuccess: onFait })
  }
  return (
    <li className={styles.ligne} data-bilan>
      <Visage quete={q} />
      <div className={styles.texte}>
        <b className={styles.nom}>{q.titre}</b>
        <span className={styles.signature}>C’était hier. Ta quête a réussi ?</span>
      </div>
      <p className={styles.choix}>
        <button
          type="button"
          disabled={bilan.isPending}
          onClick={() => {
            repondre('reussie')
          }}
        >
          <i className={styles.issue} data-issue="reussie" />
          Réussie
        </button>
        <button
          type="button"
          disabled={bilan.isPending}
          onClick={() => {
            repondre('echouee')
          }}
        >
          <i className={styles.issue} data-issue="echouee" />
          Échouée
        </button>
      </p>
    </li>
  )
}
