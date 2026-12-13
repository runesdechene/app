/**
 * QUOI     — « Ambassadeurs et égéries », la seule liste du Hub qui se choisit : on cherche un compte, on lui
 *            donne un rôle, on le retire.
 * POURQUOI — Écho lit les listes du projet sans les changer ; sa carte « Ambassadeurs » mène ici (echo.reglage.ts).
 */
import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { Balise } from '@/shared/ui/Balise'
import { Bloc } from '@/shared/ui/Bloc'
import { Bouton } from '@/shared/ui/Bouton'
import { EnTeteDePage } from '@/shared/ui/EnTeteDePage'
import { ChampDeRecherche } from '@/shared/ui/ChampDeRecherche'
import { TitreDeSection } from '@/shared/ui/TitreDeSection'
import { chercherComptes, ROLES, type Ambassadeur } from '../api/ambassadeurs'
import { useAmbassadeurs } from '../hooks/useAmbassadeurs'
import styles from './Ambassadeurs.module.css'

function Portrait({ avatar }: { avatar: string | null }) {
  return avatar ? <img className={styles.portrait} src={avatar} alt="" /> : <span className={styles.portrait} />
}

export function Ambassadeurs() {
  const { ambassadeurs, nommer, retirer } = useAmbassadeurs()
  const [recherche, setRecherche] = useState('')
  const trouves = useQuery({
    queryKey: ['missives-chercher-compte', recherche],
    queryFn: () => chercherComptes(recherche),
    enabled: recherche.trim().length >= 2,
  })
  const deja = new Set((ambassadeurs.data ?? []).map((a) => a.id))
  const proposes = (trouves.data ?? []).filter((c) => !deja.has(c.id))

  return (
    <Bloc>
      <div className={styles.entete}>
        <TitreDeSection titre="Ambassadeurs et égéries" />
        <div className={styles.recherche}>
          <ChampDeRecherche valeur={recherche} onChange={setRecherche} etiquette="Ajouter : un nom, un e-mail…" />
        </div>
      </div>
      {proposes.length > 0 && (
        <ul className={styles.personnes} aria-label="Comptes trouvés">
          {proposes.map((c) => (
            <li key={c.id} aria-label={c.nom} className={styles.personne}>
              <Portrait avatar={c.avatar} />
              <span className={styles.qui}>
                <strong>{c.nom}</strong>
                <span className={styles.detail}>{c.email ?? 'sans e-mail'}</span>
              </span>
              <Bouton sorte="discret" onClick={() => { nommer.mutate({ id: c.id, role: 'ambassadeur' }) }}>Ambassadeur</Bouton>
              <Bouton sorte="discret" onClick={() => { nommer.mutate({ id: c.id, role: 'egerie' }) }}>Égérie</Bouton>
            </li>
          ))}
        </ul>
      )}
      <ul className={styles.personnes} aria-label="Ambassadeurs et égéries">
        {(ambassadeurs.data ?? []).map((a: Ambassadeur) => (
          <li key={a.id} aria-label={a.nom} className={styles.personne}>
            <Portrait avatar={a.avatar} />
            <span className={styles.qui}>
              <span>
                <strong>{a.nom}</strong> <Balise texte={ROLES[a.role]} teinte="porteur" />
              </span>
              <span className={styles.detail}>
                {ROLES[a.role]} · {a.fragments} Fragment{a.fragments > 1 ? 's' : ''}
              </span>
            </span>
            <Bouton sorte="discret" onClick={() => { retirer.mutate(a.id) }}>Retirer</Bouton>
          </li>
        ))}
        {ambassadeurs.data?.length === 0 && (
          <li className={styles.calme}>Personne encore. Cherche un compte pour le nommer ambassadeur ou égérie.</li>
        )}
      </ul>
    </Bloc>
  )
}

export function PageAmbassadeurs() {
  return (
    <div className={styles.ecran}>
      <EnTeteDePage surtitre="Communauté" titre="Les ambassadeurs" phrase="C’est toi qui les choisis ; Écho leur écrit par la liste « Ambassadeurs et égéries »." />
      <Ambassadeurs />
    </div>
  )
}
