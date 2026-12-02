/**
 * QUOI     — écrire sa réponse à quelqu'un qui a répondu à une lettre, et l'envoyer d'ici : elle part par Resend sous
 *            l'adresse des lettres, dans le fil de la personne, et se range sous son message.
 * POURQUOI — « Répondre » ouvrait la messagerie : la conversation se perdait hors d'Écho.
 */
import { useId, useState } from 'react'
import { Alerte } from '@/shared/ui/Alerte'
import type { Reponse } from '../api/reponses'
import { useRepondre } from '../hooks/useReponses'
import { useSignature } from '../hooks/useSignature'
import { debutDeReponse } from '../lib/reponses'
import styles from './Repondre.module.css'

export function Repondre({ r, onEnvoyee, ecarter }: { r: Reponse; onEnvoyee?: () => void; ecarter?: { libelle: string; onClick: () => void } }) {
  const id = useId()
  // La signature d'Écho, quand elle est allumée, remplace le « Uriel » du bas : le brouillon part sans.
  const signeSeul = useSignature().data?.actif ?? false
  const [modifie, setTexte] = useState<string | null>(null)
  const texte = modifie ?? debutDeReponse(r, signeSeul)
  const envoi = useRepondre()
  const prenom = r.nom?.trim().split(/\s+/)[0] ?? r.de
  // Le brouillon de départ ne compte pas : il faut avoir écrit quelque chose entre « Bonjour » et la signature.
  const ecrit = texte.trim() !== '' && texte.trim() !== debutDeReponse(r, signeSeul).trim()

  return (
    <div className={styles.zone}>
      <label htmlFor={id} className={styles.etiquette}>
        <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M3 13l1-3.5L11.5 2 14 4.5 6.5 12zM9.5 4l2.5 2.5" />
        </svg>
        Ta réponse à {prenom}
      </label>
      <textarea id={id} className={styles.champ} value={texte} rows={5} onChange={(e) => { setTexte(e.target.value) }} />
      {envoi.error && <Alerte ton="erreur" titre="La réponse n’est pas partie">{envoi.error.message}</Alerte>}
      <div className={styles.pied}>
        <span className={styles.aide}>Elle part sous l’adresse des lettres, dans son fil.</span>
        {ecarter && <button type="button" className={styles.discret} onClick={ecarter.onClick}>{ecarter.libelle}</button>}
        <button
          type="button"
          className={styles.principal}
          disabled={!ecrit || envoi.isPending}
          onClick={() => { envoi.mutate({ id: r.id, texte }, { onSuccess: () => { onEnvoyee?.() } }) }}
        >
          <svg viewBox="0 0 16 16" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M2 8l12-5-4.5 11L7.5 9z" />
          </svg>
          {envoi.isPending ? 'Envoi…' : `Envoyer à ${prenom}`}
        </button>
      </div>
    </div>
  )
}
