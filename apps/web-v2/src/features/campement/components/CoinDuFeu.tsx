/**
 * QUOI     — le coin du feu (maquette du camp, 14/12) : ceux qui sont là (point vert), ceux passés
 *            dans la journée (plus pâles), ceux qui ont raconté cette semaine (anneau de braise tant que
 *            leur dernier récit n'a pas été vu, gris pâle ensuite). Toucher un portrait à l'anneau de
 *            braise lit ses récits à la suite (`?conteur=<id>`) ; tout autre portrait ouvre ses
 *            Murmures (Uriel, 17/12 : le récit seulement s'il y a la couleur). Sous chaque nom, son mot du
 *            jour, et sous le mot qui y a réagi (portrait et émotion). Toucher un mot ouvre sa
 *            feuille (maquette du 15/12) ; sous le mot, combien lui ont répondu au Registre (17/12). Au bout de ma ligne, le + pour poser le mien.
 * POURQUOI — on voit qui est au camp sans classement : l'ordre dit seulement qui est là maintenant.
 */
import { useState, type ReactNode } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import messages from '@/assets/ui/onglet-messages.svg'
import { useSurOrdinateur } from '@/shared/hooks/useSurOrdinateur'
import { ilYA } from '@/shared/lib/ilYA'
import { Avatar } from '@/shared/ui/Avatar'
import type { AuFeu } from '../api/lireCamp'
import { emotionDe } from '../lib/emotions'
import { recitVu } from '../lib/recitsVus'
import styles from './Camp.module.css'
import { MotVoix } from './MotVoix'
import { REGISTRE } from './TchatDuFeu'
import { ReagirAuMot } from './ReagirAuMot'
import mot from './ReagirAuMot.module.css'

// Sous un mot, les premiers portraits ; le reste se compte.
const VISIBLES = 4

export function CoinDuFeu({
  coin,
  auCoin,
  moi,
  ajouter,
}: {
  coin: AuFeu[]
  auCoin: number
  moi: string | undefined
  ajouter: ReactNode // au bout de ma ligne : le + pour poser mon mot
}) {
  const [ouvert, setOuvert] = useState<string | null>(null)
  const [, setAdresse] = useSearchParams()
  const navigate = useNavigate()
  const surOrdinateur = useSurOrdinateur()
  // Au téléphone, les Murmures s'ouvrent à côté du camp ; sur ordinateur, dans Messages.
  const murmurer = (id: string) => {
    if (surOrdinateur) void navigate(`/messages/murmures/${id}`)
    else setAdresse({ tchat: id })
  }
  // Les réponses aux mots se lisent au Registre, sur le canal du Campement.
  const allerAuRegistre = () => {
    if (surOrdinateur) void navigate('/messages?canal=campement')
    else setAdresse({ tchat: REGISTRE, canal: 'campement' })
  }
  const autres = auCoin - coin.length
  // Le camp est en direct : la feuille suit le camp, et se ferme si le mot est parti.
  const auMot = coin.find((p) => p.id === ouvert && (p.mot ?? p.motVoix))
  return (
    <section aria-label="Au coin du feu">
      <p className={styles.surtitre}>Au coin du feu · {auCoin}</p>
      <ul className={styles.coin}>
        {coin.map((p) => {
          const ouvrir = () => {
            setOuvert(p.id)
          }
          const recitNeuf = p.recit !== null && !recitVu(p.recit)
          const moiMeme = p.id === moi
          return (
            <li key={p.id} className={styles.present}>
              <button
                type="button"
                className={styles.portrait}
                data-conteur={p.recit ? true : undefined}
                data-vu={p.recit && recitVu(p.recit) ? true : undefined}
                data-loin={!p.enLigne && !p.recit ? true : undefined}
                disabled={moiMeme && !recitNeuf}
                aria-label={
                  recitNeuf
                    ? `Lire les récits de ${p.nom}`
                    : moiMeme
                      ? p.nom
                      : `Murmurer à ${p.nom}`
                }
                onClick={() => {
                  if (recitNeuf) setAdresse({ conteur: p.id })
                  else murmurer(p.id)
                }}
              >
                <Avatar url={p.avatar} nom={p.nom} taille="petit" />
                {p.enLigne && <span className={styles.enLigne} aria-label="en ligne" />}
              </button>
              <div className={styles.quoi}>
                <div className={styles.nomEtMot}>
                  <strong>{p.nom}</strong>
                  {p.motVoix ? (
                    <MotVoix src={p.motVoix} nom={p.nom} />
                  ) : p.mot ? (
                    <button type="button" className={mot.texte} onClick={ouvrir}>
                      {p.mot}
                    </button>
                  ) : (
                    <Statut au={p} />
                  )}
                </div>
                {(p.mot ?? p.motVoix) && (
                  <div className={mot.sous}>
                    <Reactions au={p} aMoi={p.id === moi} onOuvrir={ouvrir} />
                    {p.reponses > 0 && (
                      <button
                        type="button"
                        className={mot.reponses}
                        onClick={allerAuRegistre}
                        style={{ '--icone': `url("${messages}")` }}
                      >
                        {p.reponses} réponse{p.reponses > 1 ? 's' : ''}
                      </button>
                    )}
                  </div>
                )}
              </div>
              {p.id === moi && ajouter}
            </li>
          )
        })}
      </ul>
      {autres > 0 && (
        <p className={styles.autres}>
          et {autres} autre{autres > 1 ? 's' : ''}, passés ou conteurs de la semaine
        </p>
      )}
      {auMot && (
        <ReagirAuMot
          au={auMot}
          aMoi={auMot.id === moi}
          onFermer={() => {
            setOuvert(null)
          }}
          onAuRegistre={() => {
            setOuvert(null)
            allerAuRegistre()
          }}
        />
      )}
    </section>
  )
}

// Qui a réagi au mot, à la vue de tous ; un toucher ouvre la feuille (réagir, ou lire les mots).
function Reactions({ au, aMoi, onOuvrir }: { au: AuFeu; aMoi: boolean; onOuvrir: () => void }) {
  if (aMoi && au.reactions.length === 0) return null
  const reste = au.reactions.length - VISIBLES
  return (
    <button
      type="button"
      className={mot.reactions}
      aria-label={aMoi ? 'Les réactions à ton mot' : `Réagir au mot de ${au.nom}`}
      onClick={onOuvrir}
    >
      {au.reactions.slice(0, VISIBLES).map((r) => (
        <span key={r.qui} className={mot.pastille} data-moi={r.moi || undefined} title={r.nom}>
          <Avatar url={r.avatar} nom={r.nom} taille="mini" />
          {emotionDe(r.emotion)?.emoji}
          {r.note && <span className={mot.note}>{r.note}</span>}
        </span>
      ))}
      {reste > 0 && <span className={mot.reste}>+{reste}</span>}
      {!aMoi && <span className={mot.ajouter} aria-hidden="true" />}
    </button>
  )
}

function Statut({ au }: { au: AuFeu }) {
  const statut = au.recitTitre
    ? `a raconté « ${au.recitTitre} »`
    : au.enLigne || !au.vuA
      ? 'au coin du feu'
      : `de passage ${ilYA(au.vuA)}`
  return (
    <span className={styles.statut} data-loin={!au.enLigne ? true : undefined}>
      {statut}
    </span>
  )
}
