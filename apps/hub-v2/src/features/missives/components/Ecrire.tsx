/**
 * QUOI     — « Écrire une Missive » (maquette 753:2529) : les réglages à gauche, l'e-mail à droite tel qu'il
 *            partira, à 600 px, où l'on écrit directement — un titre, un texte, une photo se touchent pour
 *            se changer. En bas des réglages : programmer, s'envoyer un essai, garder le brouillon.
 * POURQUOI — Uriel veut écrire dans le modèle entier, pas remplir un formulaire (22/10). L'e-mail affiché
 *            est le composant même que rend l'envoi (@runes/missives), en mode édition.
 * ATTENTION — une photo reste droite dans le brouillon ; elle n'est penchée, aux couleurs finales, qu'à l'essai
 *             ou à la programmation (lib/envoi).
 */
import { Carnet, Fragment, Missive, PALETTES, Simple, contrasteSuffisant, type Edition, type Modele } from '@runes/missives'
import { useRef, useState, type MouseEvent } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router'
import { verifierFichier } from '@/shared/lib/envoi'
import { Alerte } from '@/shared/ui/Alerte'
import { Bouton } from '@/shared/ui/Bouton'
import { EnTeteDePage } from '@/shared/ui/EnTeteDePage'
import { deposerPhoto, monAdresse } from '../api/missives'
import { photographierTitres } from '../lib/titres'
import { useListes } from '../hooks/useListes'
import { useMissive, type Depart } from '../hooks/useMissive'
import { useSuites } from '../hooks/useSuites'
import { changerZone, indicationsRestantes, type Brouillon } from '../lib/brouillon'
import { confirmerSuppression } from '../lib/suppression'
import { pencher } from '../lib/pencher'
import styles from './Ecrire.module.css'
import { Pastilles } from './Pastilles'
import { Reglages } from './Reglages'

const nombre = new Intl.NumberFormat('fr-FR')
const PHOTOS = { types: ['image/jpeg', 'image/png', 'image/webp'], maxOctets: 20 * 1024 * 1024 }

function Lettre({ b, edition }: { b: Brouillon; edition: Edition }) {
  const props = { couleurs: b.couleurs, apercu: b.apercu, edition }
  if (b.lettre.modele === 'missive') return <Missive {...props} contenu={b.lettre.contenu} />
  if (b.lettre.modele === 'fragment') return <Fragment {...props} contenu={b.lettre.contenu} />
  if (b.lettre.modele === 'carnet') return <Carnet {...props} contenu={b.lettre.contenu} />
  return <Simple {...props} contenu={b.lettre.contenu} />
}

/** Une adresse, une Missive : changer d'adresse repart de zéro, sans garder la lettre précédente en mémoire. */
export function EcrireMissive() {
  const { id } = useParams()
  const [choix] = useSearchParams()
  // Écho choisit le modèle et la palette avant d'écrire (/echo/ecrire?modele=fragment&palette=hiver) ; une valeur inconnue est ignorée.
  const modele = choix.get('modele')
  const palette = choix.get('palette')
  const depart: Depart | undefined = estUnModele(modele) && estUnePalette(palette) ? { modele, palette } : undefined
  return <Ecrire key={id ?? 'neuve'} id={id ? Number(id) : null} depart={depart} />
}

const estUnModele = (v: string | null): v is Modele => v === 'missive' || v === 'fragment' || v === 'carnet' || v === 'lettre'
const estUnePalette = (v: string | null): v is keyof typeof PALETTES => v !== null && v in PALETTES

export function Ecrire({ id = null, depart }: { id?: number | null; depart?: Depart | undefined }) {
  const missive = useMissive(id, depart)
  const listes = useListes()
  const { retirer } = useSuites()
  const navigate = useNavigate()
  const [quand, setQuand] = useState<'maintenant' | 'plus-tard'>('maintenant')
  const [heure, setHeure] = useState('')
  const [message, setMessage] = useState<string | null>(null)
  const [probleme, setProbleme] = useState<string | null>(null)
  const [photoPrepare, setPhotoPrepare] = useState(false)
  // null : le champ de l'essai est fermé.
  const [essaiA, setEssaiA] = useState<string | null>(null)
  const choixDePhoto = useRef<HTMLInputElement>(null)
  const lettreAffichee = useRef<HTMLDivElement>(null)
  const zoneDePhoto = useRef<string | null>(null)
  const b = missive.brouillon

  if (missive.erreurDeLecture) return <p role="alert">Cette Missive n’a pas pu se charger : {missive.erreurDeLecture.message}</p>
  if (!b) return <p>Un instant…</p>

  const changer = (suivant: Brouillon) => {
    setMessage(null)
    setProbleme(null)
    missive.changer(suivant)
  }
  const edition: Edition = {
    onChange: (zone, valeur) => {
      changer(changerZone(b, zone, valeur))
    },
  }
  const personnes = listes.data?.find((l) => l.cle === b.liste)?.avecAccord ?? 0
  const restes = indicationsRestantes(b.lettre)
  const lettrePrete = contrasteSuffisant(b.couleurs) && restes.length === 0 && b.objet.trim() !== ''
  const pret = lettrePrete && b.liste !== null && (quand === 'maintenant' || heure !== '')
  const etape = b.etape
  const enCours = missive.programmer.isPending || missive.essai.isPending || missive.enregistrer.isPending || missive.supprimer.isPending || retirer.isPending
  // Préparer la lettre qui part (photos penchées, titres photographiés) prend quelques secondes.
  const prepare = missive.programmer.isPending || missive.essai.isPending || (etape !== null && missive.enregistrer.isPending)
  const erreur = missive.programmer.error ?? missive.essai.error ?? missive.enregistrer.error ?? missive.supprimer.error ?? retirer.error

  // Les titres se photographient tels qu'affichés : sans curseur ni pointillé d'édition dessus.
  const titres = () => {
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur()
    return lettreAffichee.current ? photographierTitres(lettreAffichee.current, deposerPhoto) : Promise.resolve({})
  }

  // Dans l'e-mail, un lien ne mène nulle part (son adresse se règle à gauche) ; une photo se remplace.
  function toucher(e: MouseEvent) {
    if (!(e.target instanceof Element)) return
    if (e.target.closest('a')) e.preventDefault()
    const photo = e.target.closest('img[data-zone]')
    if (photo) {
      zoneDePhoto.current = photo.getAttribute('data-zone')
      choixDePhoto.current?.click()
    }
  }

  async function poserPhoto(fichier: File | undefined) {
    const zone = zoneDePhoto.current
    if (!fichier || !zone || !b) return
    const refus = verifierFichier(fichier, PHOTOS)
    if (refus) {
      setProbleme(refus)
      return
    }
    setProbleme(null)
    setPhotoPrepare(true)
    try {
      // Droite et réduite : elle penche à l'écran, et ne sera penchée pour de bon qu'à l'envoi (lib/envoi).
      const url = await deposerPhoto(await pencher(fichier, 0, b.couleurs.fond))
      changer(changerZone(b, zone, url))
    } catch (err) {
      setProbleme(err instanceof Error ? err.message : 'La photo n’a pas pu être posée.')
    } finally {
      setPhotoPrepare(false)
    }
  }

  const adresseValable = /^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(essaiA?.trim() ?? '')

  async function ouvrirLEssai() {
    setEssaiA(essaiA === null ? await monAdresse() : null)
  }

  function envoyerLEssai() {
    const adresse = essaiA?.trim() ?? ''
    if (!b || !adresseValable || enCours) return
    missive.essai.mutate({ b, titres, adresse }, { onSuccess: () => { setMessage(`L’essai est parti vers ${adresse}.`) } })
  }

  const boutons = (
    <div className={styles.boutons}>
      {/* Un e-mail de suite se retire de sa suite ; une Missive neuve, jamais enregistrée, n'a rien à supprimer. */}
      {etape === null && b.id !== null && (
        <button
          type="button"
          className={styles.poubelle}
          aria-label="Supprimer"
          title="Supprimer cette lettre"
          disabled={enCours}
          onClick={() => {
            if (b.id === null || !confirmerSuppression(b.objet, b.programmee ? 'programmee' : 'brouillon')) return
            missive.supprimer.mutate(b.id, { onSuccess: () => { void navigate('/echo/lettres') } })
          }}
        >
          <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M2.5 4.5h11M6 4.5V3a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v1.5M4 4.5l.6 8a1 1 0 0 0 1 .9h4.8a1 1 0 0 0 1-.9l.6-8M6.8 7v3.5M9.2 7v3.5" />
          </svg>
        </button>
      )}
      <Bouton
        sorte="secondaire"
        disabled={enCours || (etape !== null && !lettrePrete)}
        onClick={() => {
          missive.enregistrer.mutate({ b, titres }, { onSuccess: () => { setMessage(etape === null ? 'Brouillon enregistré.' : 'Enregistré : c’est lui qui partira.') } })
        }}
      >
        {etape === null ? 'Enregistrer le brouillon' : 'Enregistrer'}
      </Bouton>
      <Bouton
        sorte="secondaire"
        disabled={enCours}
        onClick={() => { void ouvrirLEssai() }}
      >
        Envoyer un essai
      </Bouton>
      {etape !== null ? (
        <Bouton
          sorte="discret"
          disabled={enCours}
          onClick={() => {
            retirer.mutate(etape, { onSuccess: () => { void navigate('/echo/automatiques') } })
          }}
        >
          Retirer de la suite
        </Bouton>
      ) : (
      <Bouton
        disabled={!pret || enCours || missive.programmer.isSuccess}
        onClick={() => {
          missive.programmer.mutate(
            { b, quand: quand === 'maintenant' ? null : new Date(heure).toISOString(), titres },
            // « Les envois » montre la suite ; quitter l'écran empêche aussi de recliquer.
            { onSuccess: () => { void navigate('/echo/lettres') } },
          )
        }}
      >
        {missive.programmer.isPending || missive.programmer.isSuccess
          ? 'Programmation…'
          : `${quand === 'maintenant' ? 'Envoyer à' : 'Programmer pour'} ${nombre.format(personnes)} personne${personnes > 1 ? 's' : ''}`}
      </Bouton>
      )}
    </div>
  )

  return (
    <div className={styles.ecran}>
      <EnTeteDePage
        surtitre="Écho"
        // L'objet nomme la Missive ; tant qu'il est vide, l'écran dit ce qu'on y fait.
        titre={b.objet.trim() || (etape === null ? 'Écrire une Missive' : 'Un e-mail de suite')}
        phrase="Tu écris directement dans l’e-mail : touche un titre, un texte ou une photo pour le changer."
        aDroite={boutons}
      />
      {essaiA !== null && (
        <form className={styles.essai} onSubmit={(e) => { e.preventDefault(); envoyerLEssai() }}>
          <label className={styles.champ}>
            <span className={styles.rubrique}>L’adresse qui reçoit l’essai</span>
            <input type="email" autoFocus value={essaiA} onChange={(e) => { setEssaiA(e.target.value) }} />
          </label>
          <Bouton disabled={!adresseValable || enCours} onClick={envoyerLEssai}>Envoyer l’essai</Bouton>
          <p className={styles.aide}>Il arrive comme la vraie lettre, sans « [Essai] » dans l’objet.</p>
        </form>
      )}
      {(restes.length > 0 || message || photoPrepare || probleme || erreur || prepare) && (
        <div className={styles.etat}>
          {prepare && <Alerte ton="info" titre="La lettre se prépare">Photos et titres, quelques secondes…</Alerte>}
          {restes.length > 0 && <Alerte ton="attention" titre="Reste à remplacer">{restes.join(', ')}</Alerte>}
          {photoPrepare && <Alerte ton="info" titre="La photo se prépare" />}
          {message && <Alerte ton="succes" titre={message} />}
          {probleme && <Alerte ton="erreur" titre="La photo n’a pas pu être posée">{probleme}</Alerte>}
          {erreur && <Alerte ton="erreur" titre="Ça n’a pas marché">{erreur.message}</Alerte>}
        </div>
      )}
      <div className={styles.atelier}>
        <aside className={styles.reglages}>
          <Reglages b={b} onChange={changer} listes={listes.data} />
          {etape === null && (
          <section className={styles.carte}>
            <Pastilles
              nom="Quand"
              options={[{ valeur: 'maintenant', libelle: 'Maintenant' }, { valeur: 'plus-tard', libelle: 'Plus tard' }]}
              choisi={quand}
              onChoix={setQuand}
            />
            {quand === 'plus-tard' && (
              <label className={styles.champ}>
                <span className={styles.rubrique}>Le jour et l’heure</span>
                <input type="datetime-local" value={heure} onChange={(e) => { setHeure(e.target.value) }} />
              </label>
            )}
          </section>
          )}
        </aside>
        <div ref={lettreAffichee} className={styles.lettre} onClickCapture={toucher}>
          <Lettre b={b} edition={edition} />
        </div>
      </div>
      <input
        ref={choixDePhoto}
        type="file"
        accept={PHOTOS.types.join(',')}
        hidden
        onChange={(e) => {
          void poserPhoto(e.target.files?.[0])
          e.target.value = ''
        }}
      />
    </div>
  )
}
