/**
 * QUOI     — un message du Registre, en bulle comme une messagerie (maquette du 17/12) : celles
 *            des autres à gauche, leur portrait sous la dernière de leur groupe et leur nom sur la
 *            première ; les miennes à droite. L'heure dans la bulle, en bas à droite ; dessous, les
 *            émotions — une par personne, et l'on voit qui a réagi (migration 630).
 * POURQUOI — Uriel, 17/12 : « ressembler à une vraie messagerie ». 02/10 : « un seul like, mais on
 *            voit qui a liké — plus fort », et on peut le retirer ; 17/12 : « une émotion partout,
 *            l'applaudissement par défaut ». Sur PC, les mains attendent au survol à côté de la bulle,
 *            tant que je n'ai pas réagi (05/10) ; au téléphone, un double toucher applaudit (il ne
 *            retire jamais : on ne retire pas en tapotant). Sous la bulle, les portraits de qui a réagi
 *            (ils ouvrent la liste), puis la pastille : un toucher applaudit ou retire, un appui long
 *            choisit une autre émotion. Jamais « 0 ». Son propre message se touche aussi :
 *            « ça peut arriver » (05/10).
 *            Un appui long sur le message (ou un clic droit) ouvre les émotions au-dessus et un petit
 *            menu dessous, comme Telegram (17/12) : copier ; sur le sien, le modifier dans ses
 *            15 minutes, le supprimer (11/10, migration 502). L'équipe supprime
 *            aussi celui d'un autre, ou n'en retire que la photo (17/12, migration 644). Retiré, il laisse « Message retiré », sans cœur.
 *            Une réponse à un mot du coin du feu le cite dans la bulle (migration 629), avec l'émotion que
 *            son auteur y a mise, telle qu'elle est maintenant (632). Une réponse à un message le cite
 *            aussi, et la citation remonte au message (636) : on répond par le menu, ou en glissant le
 *            message vers la gauche au doigt (17/12). Une photo envoyée avec (migration 642) se pose en
 *            haut de la bulle ; touchée, elle s'ouvre en grand.
 */
import { Fragment, useRef, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router'
import appareil from '@/assets/ui/appareil-photo.svg'
import copier from '@/assets/ui/copier.svg'
import corbeille from '@/assets/ui/corbeille.svg'
import repondre from '@/assets/ui/fleche-retour.svg'
import plume from '@/assets/ui/plume.svg'
import { Palette, PastilleEmotions, Signe } from '@/shared/ui/Emotions'
import { total, type CleReaction } from '@/shared/lib/emotions'
import { useEnvols } from '@/shared/hooks/useEnvols'
import { useMoi } from '@/shared/hooks/useMoi'
import { aLaTaille } from '@/shared/lib/image'
import { Avatar } from '@/shared/ui/Avatar'
import { Envols } from '@/shared/ui/Envols'
import { Feuille } from '@/shared/ui/Feuille'
import { MotVoix } from '@/shared/ui/MotVoix'
import { estUnMot, type Mention, type Message } from '../api/lireRegistre'
import { useAppuiLong } from '@/shared/hooks/useAppuiLong'
import { useGlisserPourRepondre } from '../hooks/useGlisserPourRepondre'
import { allerAuMessage, idDuMessage } from '../lib/allerAuMessage'
import { heureDe } from '../lib/jour'
import { decouper } from '../lib/mentions'
import { encoreModifiable } from '../lib/retouche'
import { FeuilleMessage } from './FeuilleMessage'
import { PhotoEnGrand } from './PhotoEnGrand'
import styles from './LigneMessage.module.css'

// Deux touchers plus rapprochés que ça : un double toucher.
const DOUBLE_TOUCHER_MS = 350
const PORTRAITS = 3

export function LigneMessage({
  message: m,
  suite,
  fin,
  onReagir,
  onRepondre,
  onModifier,
  onRetirer,
  onRetirerPhoto,
  balise,
}: {
  message: Message
  balise?: 'porteurs' | 'bugs' | undefined // le salon du message ; rien pour #TOUS, qui va de soi
  suite: boolean // la suite d'un même auteur : sans son nom
  fin: boolean // la dernière bulle d'un groupe : le portrait se pose à côté
  onReagir: (id: number, emotion: CleReaction | null) => void
  onRepondre: (m: Message) => void
  onModifier: (id: number, texte: string) => Promise<void>
  onRetirer: (id: number, photo: string | null) => Promise<void>
  onRetirerPhoto: (id: number, photo: string) => Promise<void>
}) {
  const { envols, lancer, finir } = useEnvols()
  const dernierToucher = useRef<number | null>(null)
  const ligne = useRef<HTMLLIElement>(null)
  const [liste, setListe] = useState(false)
  const [actions, setActions] = useState<'modifier' | 'retirer' | 'photo' | null>(null)
  // L'auteur, ou l'équipe (la base revérifie) : supprimer, retirer la photo.
  const equipe = useMoi()?.admin === true
  const aLaMain = m.moi || equipe
  const [ancre, setAncre] = useState<DOMRect | null>(null)
  const texte = m.texte
  const photo = m.photo
  // Un mot posé au feu (676) : « au feu » en tête, sa voix s'il en a une ; il ne se modifie pas ici.
  const mot = estUnMot(m)
  const modifiable = !mot && encoreModifiable(m.quand)
  const appui = useAppuiLong(
    texte !== null
      ? () => {
          setAncre(ligne.current?.getBoundingClientRect() ?? null)
        }
      : null,
  )
  const glisse = useGlisserPourRepondre(
    texte !== null
      ? () => {
          onRepondre(m)
        }
      : null,
  )
  // La photo en grand vit dans l'adresse : le retour arrière la ferme.
  const [adresse, setAdresse] = useSearchParams()
  const navigate = useNavigate()
  const enGrand = m.photo !== null && adresse.get('photo') === String(m.id)
  const reagi = m.emotions.mienne !== null
  const nombre = total(m.emotions)

  const applaudir = () => {
    onReagir(m.id, 'applaudir')
    lancer()
  }

  return (
    <li
      ref={ligne}
      id={idDuMessage(m.id)}
      className={styles.ligne}
      data-moi={m.moi || undefined}
      data-suite={suite || undefined}
      data-mentionne={m.mentionneMoi || undefined}
      data-mot={mot || undefined}
      data-glisse={glisse.decalage > 0 ? true : undefined}
      style={{
        '--glisse': `${String(glisse.decalage)}px`,
      }}
      onContextMenu={appui.onContextMenu}
      onPointerDown={(e) => {
        appui.onPointerDown?.(e)
        glisse.gestes.onPointerDown(e)
      }}
      onPointerMove={(e) => {
        appui.onPointerMove?.(e)
        glisse.gestes.onPointerMove(e)
      }}
      onPointerCancel={() => {
        appui.onPointerCancel?.()
        glisse.gestes.onPointerCancel()
      }}
      onPointerUp={(e) => {
        appui.onPointerUp?.()
        glisse.gestes.onPointerUp()
        if (reagi || texte === null || e.pointerType === 'mouse') return
        const avant = dernierToucher.current
        if (avant !== null && e.timeStamp - avant < DOUBLE_TOUCHER_MS) {
          dernierToucher.current = null
          applaudir()
        } else {
          dernierToucher.current = e.timeStamp
        }
      }}
    >
      {/* Le portrait des autres, sous la dernière bulle de leur groupe. */}
      {!m.moi &&
        (fin ? (
          <Avatar url={m.auteur.avatar} nom={m.auteur.nom} taille="mini" />
        ) : (
          <span className={styles.place} aria-hidden="true" />
        ))}
      <div className={styles.colonne}>
        <div className={styles.bulle}>
          {(mot || (!suite && (balise || !m.moi))) && (
            <span className={styles.entete}>
              {!m.moi && (
                <Link className={styles.nom} to={`/messages/explorateur/${m.auteur.id}`}>
                  {m.auteur.nom}
                </Link>
              )}
              {/* « Tugdual » #PORTEURS » : le nom, puis le salon (Uriel, 21/12). */}
              {balise && !m.moi && <span aria-hidden="true">»</span>}
              {balise && (
                <span className={styles.balise} data-balise={balise}>
                  {`#${balise.toUpperCase()}`}
                </span>
              )}
              {mot && <span className={styles.auFeu}>mot du feu</span>}
            </span>
          )}
          {m.repond && (
            <button
              type="button"
              className={styles.cite}
              aria-label={`Voir le message de ${m.repond.nom}`}
              onClick={() => {
                if (m.repond) allerAuMessage(m.repond.id)
              }}
            >
              <strong>{m.repond.nom}</strong> {m.repond.texte ?? 'Message retiré'}
            </button>
          )}
          {mot && m.cite?.voix && <MotVoix src={m.cite.voix} nom={m.auteur.nom} clair />}
          {m.cite && !mot && (
            <span className={styles.cite}>
              {m.cite.emotion && <Signe cle={m.cite.emotion} />} <strong>{m.cite.nom}</strong>{' '}
              {m.cite.texte ?? 'un vocal'}
            </span>
          )}
          {m.photo && (
            <button
              type="button"
              className={styles.photo}
              aria-label={`Voir la photo de ${m.auteur.nom}`}
              onClick={() => {
                setAdresse((a) => {
                  a.set('photo', String(m.id))
                  return a
                })
              }}
            >
              <img src={aLaTaille(m.photo, 260)} alt="" loading="lazy" />
              {/* Une photo seule porte son heure, comme une messagerie. */}
              {texte === '' && (
                <time className={styles.heureSurPhoto} dateTime={m.quand}>
                  {heureDe(m.quand)}
                </time>
              )}
            </button>
          )}
          {texte !== '' && (
            <p className={styles.texte}>
              {texte === null ? (
                <span className={styles.retire}>Message retiré</span>
              ) : (
                <TexteAvecMentions texte={texte} mentions={m.mentions} />
              )}
              {m.modifie && texte !== null && <span className={styles.modifie}> (modifié)</span>}
              <time className={styles.heure} dateTime={m.quand}>
                {heureDe(m.quand)}
              </time>
            </p>
          )}
        </div>

        {nombre > 0 && (
          <div className={styles.reactions}>
            <button
              type="button"
              className={styles.qui}
              aria-label={`Voir qui a réagi (${String(nombre)})`}
              title={m.reactions.map((p) => p.nom).join(', ')}
              onClick={() => {
                setListe(true)
              }}
            >
              {m.reactions.slice(0, PORTRAITS).map((p) => (
                <Avatar key={p.id} url={p.avatar} nom={p.nom} taille="mini" />
              ))}
            </button>
            <PastilleEmotions
              emotions={m.emotions}
              nom={`le message de ${m.auteur.nom}`}
              {...(texte !== null && {
                onChoisir: (emotion: CleReaction | null) => {
                  onReagir(m.id, emotion)
                },
              })}
            />
          </div>
        )}
      </div>

      {/* Sur PC, au survol, les mains à côté de la bulle — tant que je n'ai pas réagi. */}
      {!reagi && texte !== null && (
        <button
          type="button"
          className={styles.aimer}
          aria-label={`Applaudir le message de ${m.auteur.nom}`}
          onClick={applaudir}
        >
          <Signe cle="applaudir" />
          <Envols envols={envols} onFin={finir} />
        </button>
      )}

      {ancre && (
        <Palette
          ancre={ancre}
          mienne={m.emotions.mienne}
          onChoisir={(emotion) => {
            onReagir(m.id, emotion)
          }}
          onFermer={() => {
            setAncre(null)
          }}
          menu={[
            ...(texte === null
              ? []
              : [
                  {
                    nom: 'Répondre',
                    icone: repondre,
                    faire: () => {
                      onRepondre(m)
                    },
                  },
                ]),
            ...(texte === null
              ? []
              : [
                  {
                    nom: 'Copier',
                    icone: copier,
                    faire: () => void navigator.clipboard.writeText(texte),
                  },
                ]),
            ...(m.moi && modifiable
              ? [
                  {
                    nom: 'Modifier',
                    icone: plume,
                    faire: () => {
                      setActions('modifier')
                    },
                  },
                ]
              : []),
            // Une photo seule se supprime avec son message : pas de « Retirer la photo ».
            ...(aLaMain && m.photo && texte
              ? [
                  {
                    nom: 'Retirer la photo',
                    icone: appareil,
                    faire: () => {
                      setActions('photo')
                    },
                  },
                ]
              : []),
            ...(aLaMain
              ? [
                  {
                    nom: 'Supprimer',
                    icone: corbeille,
                    faire: () => {
                      setActions('retirer')
                    },
                  },
                ]
              : []),
          ]}
        />
      )}

      {actions && texte !== null && (
        <FeuilleMessage
          etape={actions}
          texte={texte}
          modifiable={modifiable}
          maximum={500}
          onModifier={(t) => onModifier(m.id, t)}
          onRetirer={() => onRetirer(m.id, photo)}
          onRetirerPhoto={photo ? () => onRetirerPhoto(m.id, photo) : undefined}
          onFermer={() => {
            setActions(null)
          }}
        />
      )}

      {enGrand && m.photo && (
        <PhotoEnGrand
          url={m.photo}
          onFermer={() => {
            void navigate(-1)
          }}
        />
      )}

      {liste && (
        <Feuille
          titre="Ils ont réagi"
          onFermer={() => {
            setListe(false)
          }}
        >
          <ul className={styles.liste}>
            {m.reactions.map((p) => (
              <li key={p.id}>
                <Link className={styles.personne} to={`/messages/explorateur/${p.id}`}>
                  <Avatar url={p.avatar} nom={p.nom} taille="mini" />
                  {p.nom}
                  <Signe cle={p.emotion} />
                </Link>
              </li>
            ))}
          </ul>
        </Feuille>
      )}
    </li>
  )
}

// Le texte d'un message, ses « @Nom » en liens vers les profils.
function TexteAvecMentions({ texte, mentions }: { texte: string; mentions: Mention[] }) {
  return decouper(texte, mentions).map((morceau, i) =>
    'mention' in morceau ? (
      <Link key={i} className={styles.mention} to={`/messages/explorateur/${morceau.mention.id}`}>
        @{morceau.mention.nom}
      </Link>
    ) : (
      <Fragment key={i}>{morceau.texte}</Fragment>
    ),
  )
}
