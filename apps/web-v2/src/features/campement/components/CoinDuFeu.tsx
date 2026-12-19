/**
 * QUOI     — le coin du feu (maquette du camp, 14/12) : ceux qui sont là (point vert), ceux passés
 *            dans la journée (plus pâles), ceux qui ont publié cette semaine, récit ou sondage (anneau de braise tant que
 *            leur dernier récit n'a pas été vu, gris pâle ensuite). Toucher un portrait à l'anneau de
 *            braise lit ses récits à la suite (`?conteur=<id>`) ; tout autre portrait ouvre ses
 *            Murmures (Uriel, 17/12 : le récit seulement s'il y a la couleur). Sous chaque nom, son mot du
 *            jour ; sous le mot, sa pastille d'émotions (un toucher applaudit, un appui long choisit, 17/12)
 *            et combien lui ont répondu au Registre (17/12). Toucher un mot ouvre sa feuille : qui y a
 *            réagi, y répondre (maquette du 15/12). Au bout de ma ligne, le + pour poser le mien.
 *            Au-delà de huit, les six premiers seulement : le reste se déplie sur place (17/12).
 * POURQUOI — on voit qui est au camp sans classement : l'ordre dit seulement qui est là maintenant.
 */
import { useState, type ReactNode } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import messages from '@/assets/ui/onglet-messages.svg'
import { useSurOrdinateur } from '@/shared/hooks/useSurOrdinateur'
import { ilYA } from '@/shared/lib/ilYA'
import { Avatar } from '@/shared/ui/Avatar'
import type { AuFeu } from '../api/lireCamp'
import { useGestesDuCamp } from '../hooks/useCamp'
import type { CleReaction } from '@/shared/lib/emotions'
import { recitVu } from '../lib/recitsVus'
import styles from './Camp.module.css'
import { PastilleEmotions } from '@/shared/ui/Emotions'
import { MotVoix } from './MotVoix'
import { REGISTRE } from './TchatDuFeu'
import { ReagirAuMot } from './ReagirAuMot'
import mot from './ReagirAuMot.module.css'

// Au-delà de SEUIL personnes, on n'en montre que VISIBLES : le tri met devant ceux qui comptent.
const VISIBLES = 6
const SEUIL = 8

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
  const [deplie, setDeplie] = useState(false)
  const [, setAdresse] = useSearchParams()
  const navigate = useNavigate()
  const { reagirAuMot } = useGestesDuCamp()
  const surOrdinateur = useSurOrdinateur()
  // Au téléphone, les Murmures s'ouvrent à côté du camp ; sur ordinateur, dans Messages.
  const murmurer = (id: string) => {
    if (surOrdinateur) void navigate(`/messages/murmures/${id}`)
    else setAdresse({ tchat: id })
  }
  // Les réponses aux mots se lisent au Registre, sur le canal du Campement.
  const allerAuRegistre = () => {
    if (surOrdinateur) void navigate('/messages?canal=campement')
    else setAdresse({ tchat: REGISTRE })
  }
  const replie = !deplie && coin.length > SEUIL
  const autres = auCoin - (replie ? VISIBLES : coin.length)
  // Le camp est en direct : la feuille suit le camp, et se ferme si le mot est parti.
  const auMot = coin.find((p) => p.id === ouvert && (p.mot ?? p.motVoix))
  return (
    <section aria-label="Au coin du feu">
      <p className={styles.surtitre}>Au coin du feu · {auCoin}</p>
      <ul className={styles.coin}>
        {(replie ? coin.slice(0, VISIBLES) : coin).map((p) => {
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
                    <PastilleEmotions
                      emotions={p.emotions}
                      nom={`le mot de ${p.nom}`}
                      {...(!moiMeme && {
                        onChoisir: (emotion: CleReaction | null) => {
                          reagirAuMot(p.id, emotion)
                        },
                      })}
                    />
                    {/* Un vocal ne s'ouvre pas d'un toucher : le « + » mène à sa feuille. */}
                    {p.motVoix && (!moiMeme || p.reactions.length > 0) && (
                      <button
                        type="button"
                        className={mot.reactions}
                        aria-label={moiMeme ? 'Les réactions à ton mot' : `Le mot de ${p.nom}`}
                        onClick={ouvrir}
                      >
                        <span className={mot.ajouter} aria-hidden="true" />
                      </button>
                    )}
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
      {replie ? (
        <button
          type="button"
          className={styles.deplier}
          onClick={() => {
            setDeplie(true)
          }}
        >
          <span className={styles.empiles} aria-hidden="true">
            {coin.slice(VISIBLES, VISIBLES + 5).map((p) => (
              <Avatar key={p.id} url={p.avatar} nom={p.nom} taille="mini" />
            ))}
          </span>
          et {autres} autres au coin du feu
        </button>
      ) : (
        autres > 0 && (
          <p className={styles.autres}>
            et {autres} autre{autres > 1 ? 's' : ''}, passés ou conteurs de la semaine
          </p>
        )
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

function Statut({ au }: { au: AuFeu }) {
  const statut = au.recitTitre
    ? `${au.recitSondage ? 'demande' : 'a raconté'} « ${au.recitTitre} »`
    : au.enLigne || !au.vuA
      ? 'au coin du feu'
      : `de passage ${ilYA(au.vuA)}`
  return (
    <span className={styles.statut} data-loin={!au.enLigne ? true : undefined}>
      {statut}
    </span>
  )
}
