/**
 * QUOI     — « La signature » d'Écho : ce qui s'ajoute sous chaque réponse (nom, rôle, logo, site, Instagram), et un aperçu
 *            de la réponse telle que la personne la lira.
 * POURQUOI — la réponse part sous l'adresse de la marque : sans signature, elle a l'air d'un message personnel.
 */
import { useId, useRef, useState } from 'react'
import { verifierFichier } from '@/shared/lib/envoi'
import { Alerte } from '@/shared/ui/Alerte'
import { Bouton } from '@/shared/ui/Bouton'
import { EnTeteDePage } from '@/shared/ui/EnTeteDePage'
import { deposerLogo, type Signature as Valeurs } from '../api/signature'
import { useEnregistrerSignature, useSignature } from '../hooks/useSignature'
import styles from './Signature.module.css'

const LOGO = { types: ['image/png', 'image/jpeg', 'image/webp'], maxOctets: 5 * 1024 * 1024 }
// « @runesdechene » comme l'adresse complète du profil : on n'en garde que l'identifiant, comme le fait l'envoi.
const identifiant = (insta: string) => insta.trim().replace(/^@/, '').replace(/^https?:\/\/(www\.)?instagram\.com\//i, '').replace(/\/$/, '')

function Champ({ etiquette, valeur, onChange }: { etiquette: string; valeur: string; onChange: (v: string) => void }) {
  const id = useId()
  return (
    <div className={styles.champ}>
      <label htmlFor={id}>{etiquette}</label>
      <input id={id} type="text" value={valeur} onChange={(e) => { onChange(e.target.value) }} />
    </div>
  )
}

function Apercu({ v }: { v: Valeurs }) {
  const insta = identifiant(v.instagram)
  // Le logo est carré, de la hauteur du texte à sa droite : le nom (21 px), le rôle (21 px), les liens (20 px), comme dans l'e-mail.
  const hauteur = 21 + (v.role ? 21 : 0) + (v.site || insta ? 20 : 0)
  return (
    <div className={styles.table}>
      <div className={styles.courrier}>
        <div className={styles.entete}><span>De</span><b>Runes de Chêne</b><span>Pour</span><span>camille@exemple.fr</span></div>
        <div className={styles.texte}>
          <p>Bonjour Camille,</p>
          <p>Merci beaucoup ! Oui, les Vikings arrivent au printemps.</p>
          {v.actif && (
            <div className={styles.signature}>
              {v.logo && <img className={styles.marque} src={v.logo} alt="" width={hauteur} height={hauteur} />}
              <div>
                <b>{v.nom}</b>
                {v.role && <span className={styles.role}>{v.role}</span>}
                <span className={styles.liens}>{v.site && <span>{v.site}</span>}{insta && <span>{`@${insta}`}</span>}</span>
              </div>
            </div>
          )}
          <p className={styles.citation}>Le 2 décembre 2026, Camille a écrit : Merci pour ta lettre.</p>
        </div>
      </div>
    </div>
  )
}

function Formulaire({ depart }: { depart: Valeurs }) {
  const [v, setV] = useState(depart)
  const [probleme, setProbleme] = useState<string | null>(null)
  const [depose, setDepose] = useState(false)
  const fichier = useRef<HTMLInputElement>(null)
  const enregistrer = useEnregistrerSignature()
  const regle = <K extends keyof Valeurs>(cle: K) => (valeur: Valeurs[K]) => { setV((anciennes) => ({ ...anciennes, [cle]: valeur })) }

  async function choisirLogo(f: File | undefined) {
    if (!f) return
    const refus = verifierFichier(f, LOGO)
    if (refus) { setProbleme(refus); return }
    setProbleme(null)
    try {
      setV({ ...v, logo: await deposerLogo(f) })
      setDepose(true)
    } catch (e) {
      setProbleme(e instanceof Error ? e.message : 'Le logo n’a pas pu être déposé.')
    }
  }

  return (
    <div className={styles.corps}>
      <form className={styles.champs} onSubmit={(e) => { e.preventDefault() }}>
        <h2 className={styles.rubrique}>Ce qui s’y trouve</h2>
        <Champ etiquette="Ton nom" valeur={v.nom} onChange={regle('nom')} />
        <Champ etiquette="Ton rôle" valeur={v.role} onChange={regle('role')} />
        <div className={styles.logo}>
          {v.logo ? <img className={styles.vignette} src={v.logo} alt="Le logo" /> : <span className={styles.vignette} aria-hidden="true">R</span>}
          <div className={styles.logoActions}>
            <span className={styles.etiquette}>Le logo</span>
            <input ref={fichier} className={styles.cache} type="file" accept="image/png,image/jpeg,image/webp" aria-label="Choisir une image" onChange={(e) => { void choisirLogo(e.target.files?.[0]) }} />
            <Bouton sorte="secondaire" onClick={() => { fichier.current?.click() }}>{v.logo ? 'Changer l’image' : 'Choisir une image'}</Bouton>
          </div>
        </div>
        <Champ etiquette="Le site" valeur={v.site} onChange={regle('site')} />
        <Champ etiquette="Instagram" valeur={v.instagram} onChange={regle('instagram')} />
        <div className={styles.interrupteur}>
          <span id="signature-active">Ajouter la signature aux réponses</span>
          <button type="button" role="switch" className={styles.bascule} aria-checked={v.actif} aria-labelledby="signature-active" onClick={() => { setV({ ...v, actif: !v.actif }) }} />
        </div>
        {probleme && <Alerte ton="erreur" titre="Le logo n’a pas pu être ajouté">{probleme}</Alerte>}
        {enregistrer.error && <Alerte ton="erreur" titre="La signature n’a pas pu être enregistrée">{enregistrer.error.message}</Alerte>}
        {depose && !enregistrer.isSuccess && <p className={styles.aide}>Le logo est déposé : enregistre pour l’utiliser.</p>}
        <div className={styles.actions}>
          <Bouton disabled={enregistrer.isPending} onClick={() => { enregistrer.mutate(v) }}>{enregistrer.isPending ? 'Enregistrement…' : 'Enregistrer'}</Bouton>
          {enregistrer.isSuccess && <span className={styles.ok} role="status">Enregistrée</span>}
        </div>
      </form>
      <div className={styles.apercu}>
        <div className={styles.legende}><span>Ce que Camille recevra</span><span>Exemple</span></div>
        <Apercu v={v} />
      </div>
    </div>
  )
}

export function Signature() {
  const { data, error } = useSignature()
  return (
    <div className={styles.ecran}>
      <EnTeteDePage surtitre="Écho" titre="La signature" phrase="Elle s’ajoute toute seule sous chaque réponse que tu envoies, pour qu’on y reconnaisse Runes de Chêne." />
      {error && <Alerte ton="erreur" titre="La signature n’a pas pu être lue">{error.message}</Alerte>}
      {data && <Formulaire depart={data} />}
    </div>
  )
}
