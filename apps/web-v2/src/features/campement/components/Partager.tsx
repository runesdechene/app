/**
 * QUOI     — partager une découverte (maquette de la page d'ajout, 14/12) : 1. ce qu'on a découvert
 *            (un texte, des photos ou sa voix) et son titre ; 2. ce que ça nous fait (une émotion,
 *            ce que ça évoque) ; 3. par-dessus, s'il veut, un sondage ; puis « Partager mon récit ».
 * POURQUOI — l'énigme et la Carte viendront par-dessus (tranche 3). La vidéo, plus tard.
 */
import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import ajouter from '@/assets/ui/ajouter.svg'
import { partager } from '../api/campement'
import { campementKey } from '../hooks/useCampement'
import { useEnregistreur } from '../hooks/useEnregistreur'
import { EMOTIONS, type CleEmotion } from '../lib/emotions'
import styles from './Partager.module.css'

type Format = 'Texte' | 'Photos' | 'Voix'
const FORMATS: Format[] = ['Texte', 'Photos', 'Voix']
const PHOTOS_MAX = 4
const CHOIX_MAX = 4 // deux à quatre choix (mig 617)

export function Partager() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const micro = useEnregistreur()
  const [format, setFormat] = useState<Format>('Photos')
  const [titre, setTitre] = useState('')
  const [texte, setTexte] = useState('')
  const [photos, setPhotos] = useState<{ fichier: File; apercu: string }[]>([])
  const [emotion, setEmotion] = useState<CleEmotion | null>(null)
  const [evocation, setEvocation] = useState('')
  const [sondage, setSondage] = useState(false)
  const [question, setQuestion] = useState('')
  const [choix, setChoix] = useState(['', ''])
  // Une adresse par enregistrement, pas une par rendu : sinon le lecteur recharge à chaque lettre.
  const ecoute = useMemo(() => micro.voix && URL.createObjectURL(micro.voix), [micro.voix])

  const envoi = useMutation({
    mutationFn: () =>
      partager({
        titre,
        texte: format === 'Texte' ? texte : '',
        photos: format === 'Photos' ? photos.map((p) => p.fichier) : [],
        voix: format === 'Voix' ? micro.voix : null,
        emotion,
        evocation,
        sondage: sondage ? { question, choix: choix.filter((c) => c.trim() !== '') } : null,
      }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: campementKey })
      void navigate('/campement', { replace: true })
    },
  })

  const support =
    format === 'Texte'
      ? texte.trim() !== ''
      : format === 'Photos'
        ? photos.length > 0
        : !!micro.voix
  // Un sondage commencé se finit : une question et deux choix au moins.
  const sondagePret =
    !sondage || (question.trim() !== '' && choix.filter((c) => c.trim() !== '').length >= 2)
  const pret = titre.trim() !== '' && support && sondagePret && !envoi.isPending

  return (
    <div className={styles.page}>
      <div className={styles.bandeau}>
        <p className={styles.accueil}>Tu prends place au coin du feu.</p>
      </div>

      <div className={styles.feuille}>
        <h2 className={styles.etape}>
          <span className={styles.cire}>1</span>Qu’as-tu découvert ?
        </h2>
        <div className={styles.formats}>
          {FORMATS.map((f) => (
            <button
              key={f}
              type="button"
              className={[styles.format, f === format && styles.choisi].filter(Boolean).join(' ')}
              aria-pressed={f === format}
              onClick={() => {
                setFormat(f)
              }}
            >
              {f}
            </button>
          ))}
        </div>

        {format === 'Texte' && (
          <textarea
            className={styles.champ}
            rows={5}
            maxLength={2000}
            aria-label="Ton récit"
            placeholder="Un livre, une lecture, un détail que personne ne regarde…"
            value={texte}
            onChange={(e) => {
              setTexte(e.target.value)
            }}
          />
        )}

        {format === 'Photos' && (
          <div className={styles.photos}>
            {photos.map((p) => (
              <img key={p.apercu} src={p.apercu} alt="" className={styles.photo} />
            ))}
            {photos.length < PHOTOS_MAX && (
              <label className={styles.ajouterPhoto} aria-label="Ajouter une photo">
                <span className={styles.icone} style={{ '--icone': `url("${ajouter}")` }} />
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  hidden
                  onChange={(e) => {
                    const choisies = [...(e.target.files ?? [])].map((fichier) => ({
                      fichier,
                      apercu: URL.createObjectURL(fichier),
                    }))
                    setPhotos((d) => [...d, ...choisies].slice(0, PHOTOS_MAX))
                  }}
                />
              </label>
            )}
          </div>
        )}

        {format === 'Voix' && (
          <div className={styles.voix}>
            <button
              type="button"
              className={[styles.micro, micro.enCours && styles.enregistre]
                .filter(Boolean)
                .join(' ')}
              onClick={micro.enCours ? micro.arreter : micro.commencer}
              aria-label={micro.enCours ? 'Arrêter' : 'Enregistrer ta voix'}
            />
            <p className={styles.aideVoix}>
              {micro.refus
                ? 'Le micro est refusé : autorise-le dans ton navigateur.'
                : micro.enCours
                  ? 'Je t’écoute… touche pour arrêter.'
                  : micro.voix
                    ? 'C’est enregistré. Touche pour recommencer.'
                    : 'Touche pour raconter, deux minutes au plus.'}
            </p>
            {ecoute && !micro.enCours && <audio className={styles.ecoute} src={ecoute} controls />}
          </div>
        )}

        <label className={styles.libelle} htmlFor="titre-recit">
          TON TITRE
        </label>
        <input
          id="titre-recit"
          className={styles.titre}
          maxLength={90}
          value={titre}
          onChange={(e) => {
            setTitre(e.target.value)
          }}
        />

        <h2 className={styles.etape}>
          <span className={styles.cire}>2</span>Ce que ça te fait
        </h2>
        <div className={styles.emotions}>
          {EMOTIONS.map((e) => (
            <button
              key={e.cle}
              type="button"
              className={[styles.emotion, e.cle === emotion && styles.choisi]
                .filter(Boolean)
                .join(' ')}
              aria-pressed={e.cle === emotion}
              onClick={() => {
                setEmotion(e.cle === emotion ? null : e.cle)
              }}
            >
              {e.emoji} {e.nom.charAt(0).toUpperCase() + e.nom.slice(1)}
            </button>
          ))}
        </div>
        <label className={styles.libelle} htmlFor="evocation-recit">
          CE QUE ÇA T’ÉVOQUE
        </label>
        <textarea
          id="evocation-recit"
          className={styles.champ}
          rows={3}
          maxLength={280}
          value={evocation}
          onChange={(e) => {
            setEvocation(e.target.value)
          }}
        />

        <h2 className={styles.etape}>
          <span className={styles.cire}>3</span>Par-dessus, si tu veux
        </h2>
        <div className={styles.formats}>
          {[false, true].map((avec) => (
            <button
              key={String(avec)}
              type="button"
              className={[styles.format, avec === sondage && styles.choisi]
                .filter(Boolean)
                .join(' ')}
              aria-pressed={avec === sondage}
              onClick={() => {
                setSondage(avec)
              }}
            >
              {avec ? 'Un sondage' : 'Rien'}
            </button>
          ))}
        </div>
        {sondage && (
          <div className={styles.sondage}>
            <input
              className={styles.titre}
              aria-label="Ta question"
              placeholder="Ta question"
              maxLength={120}
              value={question}
              onChange={(e) => {
                setQuestion(e.target.value)
              }}
            />
            {choix.map((c, i) => (
              <input
                // Les choix ne se retirent pas : leur rang suffit comme clé.
                key={i}
                className={styles.choix}
                aria-label={`Choix ${String(i + 1)}`}
                placeholder={`Choix ${String(i + 1)}`}
                maxLength={80}
                value={c}
                onChange={(e) => {
                  setChoix((d) => d.map((x, j) => (j === i ? e.target.value : x)))
                }}
              />
            ))}
            {choix.length < CHOIX_MAX && (
              <button
                type="button"
                className={styles.unDePlus}
                onClick={() => {
                  setChoix((d) => [...d, ''])
                }}
              >
                + Un choix de plus
              </button>
            )}
          </div>
        )}

        {envoi.isError && (
          <p className={styles.erreur} role="alert">
            Ton récit n’est pas parti. Réessaie dans un instant.
          </p>
        )}
      </div>

      <div className={styles.geste}>
        <button
          type="button"
          className={styles.partager}
          disabled={!pret}
          onClick={() => {
            envoi.mutate()
          }}
        >
          {envoi.isPending ? 'Le récit part…' : 'Partager mon récit'}
        </button>
      </div>
    </div>
  )
}
