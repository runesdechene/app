/**
 * QUOI     — partager une découverte (maquette de la page d'ajout, 14/12) : 1. ce qu'on a découvert
 *            (un texte, des photos ou sa voix) et son titre ; 2. ce que ça nous fait (une émotion,
 *            ce que ça évoque) ; 3. par-dessus, s'il veut, un sondage ou une énigme (`Couche`) ;
 *            puis « Partager mon récit ». Ou un sondage seul, sans récit : sa
 *            question, ses choix, une photo en fond s'il veut. `?sondage` (« Lancer le tien ») l'ouvre.
 * POURQUOI — en bas, « Sur la Carte » (un lieu ou une zone) et l'aperçu tel que le camp l'entendra.
 */
import { useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import ajouter from '@/assets/ui/ajouter.svg'
import { useMoi } from '@/shared/hooks/useMoi'
import { partager } from '../api/campement'
import { useCamp } from '../hooks/useCamp'
import { campementKey } from '../hooks/useCampement'
import { useEnregistreur } from '../hooks/useEnregistreur'
import { BROUILLON_VIDE, versCouche } from '../lib/couche'
import { EMOTIONS, type CleEmotion } from '@/shared/lib/emotions'
import { refusVideo, VIDEO_TYPES } from '../lib/video'
import { Apercu } from './Apercu'
import { ApercuSondage } from './ApercuSondage'
import { Champs, Couche } from './Couche'
import { SurLaCarte, type Ancrage } from './SurLaCarte'
import styles from './Partager.module.css'

type Format = 'Texte' | 'Photos' | 'Vidéo' | 'Voix' | 'Sondage'
const FORMATS: Format[] = ['Texte', 'Photos', 'Vidéo', 'Voix', 'Sondage']
const PHOTOS_MAX = 4

export function Partager() {
  const navigate = useNavigate()
  const [adresse] = useSearchParams()
  const queryClient = useQueryClient()
  const micro = useEnregistreur()
  const [format, setFormat] = useState<Format>(adresse.has('sondage') ? 'Sondage' : 'Photos')
  const [titre, setTitre] = useState('')
  const [texte, setTexte] = useState('')
  const [photos, setPhotos] = useState<{ fichier: File; apercu: string }[]>([])
  const [emotion, setEmotion] = useState<CleEmotion | null>(null)
  const [evocation, setEvocation] = useState('')
  const [couche, setCouche] = useState(BROUILLON_VIDE)
  const [video, setVideo] = useState<{ fichier: File; apercu: string } | null>(null)
  const [refus, setRefus] = useState<string | null>(null)
  const [ancrage, setAncrage] = useState<Ancrage>({ genre: 'Nulle part', lieu: null })
  const { camp } = useCamp()
  const moi = useMoi()?.id
  const ouvert = camp && !camp.bientot ? camp : null
  const moiAuFeu = ouvert?.coin.find((p) => p.id === moi)
  // Une adresse par enregistrement, pas une par rendu : sinon le lecteur recharge à chaque lettre.
  const ecoute = useMemo(() => micro.voix && URL.createObjectURL(micro.voix), [micro.voix])

  // Un sondage seul : pas de titre, d'émotion ni de lieu ; la question et une photo au plus.
  const seul = format === 'Sondage'
  const brouillon = seul ? { ...couche, genre: 'Un sondage' as const } : couche
  const photosMax = seul ? 1 : PHOTOS_MAX
  const visibles = photos.slice(0, photosMax)

  const envoi = useMutation({
    mutationFn: () =>
      partager({
        titre: seul ? '' : titre,
        texte: format === 'Texte' ? texte : '',
        photos: format === 'Photos' || seul ? visibles.map((p) => p.fichier) : [],
        voix: format === 'Voix' ? micro.voix : null,
        video: format === 'Vidéo' ? (video?.fichier ?? null) : null,
        ancrage:
          seul || ancrage.genre === 'Nulle part' || !ancrage.lieu
            ? null
            : { lieu: ancrage.lieu.id, zone: ancrage.genre === 'Une zone' },
        emotion: seul ? null : emotion,
        evocation: seul ? '' : evocation,
        couche: versCouche(brouillon) ?? null,
      }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: campementKey })
      void navigate('/campement', { replace: true })
    },
  })

  const support = {
    Texte: texte.trim() !== '',
    Photos: photos.length > 0,
    Vidéo: !!video,
    Voix: !!micro.voix,
    Sondage: true,
  }[format]
  // Un lieu choisi en « Un lieu » ou « Une zone » : sans lui, le geste attend.
  const ancrePret = ancrage.genre === 'Nulle part' || !!ancrage.lieu
  const pret =
    (seul || (titre.trim() !== '' && ancrePret)) &&
    support &&
    versCouche(brouillon) !== undefined &&
    !envoi.isPending

  return (
    <div className={styles.page}>
      <div className={styles.bandeau}>
        <p className={styles.accueil}>
          Tu prends place au coin du feu.
          {ouvert && ouvert.auCoin > 1 && ` ${String(ouvert.auCoin)} Porteurs t’écoutent.`}
        </p>
      </div>

      <div className={styles.feuille}>
        <h2 className={styles.etape}>
          <span className={styles.cire}>1</span>
          {seul ? 'Que demandes-tu au camp ?' : 'Qu’as-tu découvert ?'}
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

        {seul && <Champs brouillon={brouillon} onChange={setCouche} />}

        {(format === 'Photos' || seul) && (
          <div className={styles.photos}>
            {visibles.map((p) => (
              <img key={p.apercu} src={p.apercu} alt="" className={styles.photo} />
            ))}
            {(seul || visibles.length < photosMax) && (
              <label
                className={styles.ajouterPhoto}
                aria-label={seul ? 'Choisir la photo de fond' : 'Ajouter une photo'}
              >
                <span className={styles.icone} style={{ '--icone': `url("${ajouter}")` }} />
                <input
                  type="file"
                  accept="image/*"
                  multiple={!seul}
                  hidden
                  onChange={(e) => {
                    const choisies = [...(e.target.files ?? [])].map((fichier) => ({
                      fichier,
                      apercu: URL.createObjectURL(fichier),
                    }))
                    // Le fond d'un sondage se remplace ; les photos d'un récit s'ajoutent.
                    setPhotos((d) => (seul ? choisies : [...d, ...choisies].slice(0, PHOTOS_MAX)))
                  }}
                />
              </label>
            )}
          </div>
        )}

        {seul && <p className={styles.aide}>Une photo en fond, si tu veux.</p>}

        {format === 'Vidéo' && (
          <div className={styles.photos}>
            {video && (
              <video className={styles.photo} src={video.apercu} muted playsInline autoPlay loop />
            )}
            <label className={styles.ajouterPhoto} aria-label="Choisir une vidéo">
              <span className={styles.icone} style={{ '--icone': `url("${ajouter}")` }} />
              <input
                type="file"
                accept={VIDEO_TYPES.join(',')}
                hidden
                onChange={(e) => {
                  const fichier = e.target.files?.[0]
                  if (!fichier) return
                  void refusVideo(fichier).then((raison) => {
                    setRefus(raison)
                    setVideo(raison ? null : { fichier, apercu: URL.createObjectURL(fichier) })
                  })
                }}
              />
            </label>
          </div>
        )}
        {format === 'Vidéo' && (
          <p className={styles.aide} role={refus ? 'alert' : undefined}>
            {refus ?? 'Une minute au plus : au coin du feu, on écoute.'}
          </p>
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

        {!seul && (
          <>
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

            <Couche brouillon={couche} onChange={setCouche} />

            <SurLaCarte ancrage={ancrage} onChange={setAncrage} />
          </>
        )}

        {brouillon.genre === 'Un sondage' && (
          <ApercuSondage
            brouillon={brouillon}
            photo={format === 'Photos' || seul ? (visibles[0]?.apercu ?? null) : null}
            nom={moiAuFeu?.nom ?? 'Toi'}
          />
        )}

        {!seul && <Apercu moi={moiAuFeu} emotion={emotion} titre={titre} genre={couche.genre} />}

        {envoi.isError && (
          <p className={styles.erreur} role="alert">
            {seul ? 'Ton sondage' : 'Ton récit'} n’est pas parti. Réessaie dans un instant.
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
          {envoi.isPending
            ? seul
              ? 'Le sondage part…'
              : 'Le récit part…'
            : seul
              ? 'Lancer mon sondage'
              : 'Partager mon récit'}
        </button>
      </div>
    </div>
  )
}
