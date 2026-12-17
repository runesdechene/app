/**
 * QUOI     — un message du Registre : le portrait, le nom, le texte et ses « @Nom », l'heure à
 *            droite ; et ses émotions — une par personne, et l'on voit qui a réagi (migration 630).
 * POURQUOI — Uriel, 02/10 : « un seul like, mais on voit qui a liké — plus fort », et on peut le
 *            retirer ; 17/12 : « une émotion partout, l'applaudissement par défaut ». La colonne
 *            reste dense : sur PC, les mains remplacent l'heure au survol — sur chaque message, tant
 *            que je n'ai pas réagi (05/10) ; au téléphone, un double toucher sur le message applaudit
 *            (il ne retire jamais : on ne retire pas en tapotant). Sous le texte, les portraits de qui
 *            a réagi (ils ouvrent la liste), puis la pastille : un toucher applaudit ou retire, un
 *            appui long choisit une autre émotion. Jamais « 0 ». Son propre message se touche aussi :
 *            « ça peut arriver » (05/10).
 *            Un appui long sur le message (ou un clic droit) ouvre les émotions au-dessus et un petit
 *            menu dessous, comme Telegram (17/12) : copier ; sur le sien, le modifier dans ses
 *            15 minutes, le supprimer (11/10, migration 502). Retiré, il laisse « Message retiré », sans cœur.
 *            Une réponse à un mot du coin du feu le cite sous le nom (migration 629), avec l'émotion que
 *            son auteur y a mise, telle qu'elle est maintenant (632). Une réponse à un message le cite
 *            aussi, et la citation remonte au message (636) : on répond par le menu, ou en glissant le
 *            message vers la gauche au doigt (17/12).
 */
import { Fragment, useRef, useState } from 'react'
import { Link } from 'react-router'
import copier from '@/assets/ui/copier.svg'
import corbeille from '@/assets/ui/corbeille.svg'
import repondre from '@/assets/ui/fleche-retour.svg'
import plume from '@/assets/ui/plume.svg'
import { Palette, PastilleEmotions, Signe } from '@/shared/ui/Emotions'
import { total, type CleReaction } from '@/shared/lib/emotions'
import { useEnvols } from '@/shared/hooks/useEnvols'
import { teinteCompagnie } from '@/shared/lib/teinte'
import { Avatar } from '@/shared/ui/Avatar'
import { Envols } from '@/shared/ui/Envols'
import { Feuille } from '@/shared/ui/Feuille'
import type { Mention, Message } from '../api/lireRegistre'
import { useAppuiLong } from '@/shared/hooks/useAppuiLong'
import { useGlisserPourRepondre } from '../hooks/useGlisserPourRepondre'
import { allerAuMessage, idDuMessage } from '../lib/allerAuMessage'
import { heureDe } from '../lib/jour'
import { decouper } from '../lib/mentions'
import { encoreModifiable } from '../lib/retouche'
import { FeuilleMessage } from './FeuilleMessage'
import styles from './LigneMessage.module.css'

// Deux touchers plus rapprochés que ça : un double toucher.
const DOUBLE_TOUCHER_MS = 350
const PORTRAITS = 3

export function LigneMessage({
  message: m,
  suite,
  prefixe,
  onReagir,
  onRepondre,
  onModifier,
  onRetirer,
}: {
  message: Message
  suite: boolean // la suite d'un même auteur : ni portrait ni nom
  prefixe: string | null // « [Bug & Suggestions] », « [Le Lys de Fer] » devant le texte
  onReagir: (id: number, emotion: CleReaction | null) => void
  onRepondre: (m: Message) => void
  onModifier: (id: number, texte: string) => Promise<void>
  onRetirer: (id: number) => Promise<void>
}) {
  const { envols, lancer, finir } = useEnvols()
  const dernierToucher = useRef<number | null>(null)
  const ligne = useRef<HTMLLIElement>(null)
  const [liste, setListe] = useState(false)
  const [actions, setActions] = useState<'modifier' | 'retirer' | null>(null)
  const [ancre, setAncre] = useState<DOMRect | null>(null)
  const texte = m.texte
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
      data-glisse={glisse.decalage > 0 ? true : undefined}
      className={[suite ? styles.suite : styles.message, m.mentionneMoi && styles.mentionne]
        .filter(Boolean)
        .join(' ')}
      data-canal={m.canalCouleur === null ? m.canal : 'compagnie'}
      style={{
        ...(m.canalCouleur !== null && teinteCompagnie(m.canalCouleur)),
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
      {suite ? (
        <span aria-hidden="true" />
      ) : (
        <Avatar url={m.auteur.avatar} nom={m.auteur.nom} taille="mini" />
      )}
      <p className={styles.texte}>
        {!suite && (
          <>
            <Link className={styles.nom} to={`/messages/explorateur/${m.auteur.id}`}>
              {m.auteur.nom}
            </Link>{' '}
          </>
        )}
        {prefixe && <span className={styles.prefixe}>{prefixe} </span>}
        {m.repond && (
          <button
            type="button"
            className={styles.cite}
            aria-label={`Voir le message de ${m.repond.nom}`}
            onClick={() => {
              if (m.repond) allerAuMessage(m.repond.id)
            }}
          >
            <strong>{m.repond.nom}</strong> · {m.repond.texte ?? 'Message retiré'}
          </button>
        )}
        {m.cite && (
          <span className={styles.cite}>
            {m.cite.emotion && <Signe cle={m.cite.emotion} />} <strong>{m.cite.nom}</strong> ·{' '}
            {m.cite.texte ?? 'un vocal'}
          </span>
        )}
        {texte === null ? (
          <em className={styles.retire}>Message retiré</em>
        ) : (
          <TexteAvecMentions texte={texte} mentions={m.mentions} />
        )}
        {m.modifie && texte !== null && <span className={styles.modifie}> (modifié)</span>}
      </p>
      <time className={styles.heure} dateTime={m.quand}>
        {heureDe(m.quand)}
      </time>

      {/* Sur PC, au survol, les mains prennent la place de l'heure — tant que je n'ai pas réagi. */}
      {!reagi && texte !== null && (
        <button
          type="button"
          className={styles.aimer}
          aria-label={`Applaudir le message de ${m.auteur.nom}`}
          onClick={applaudir}
        >
          <span aria-hidden="true">👏</span>
          <Envols envols={envols} onFin={finir} />
        </button>
      )}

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
            ...(m.moi && encoreModifiable(m.quand)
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
            ...(m.moi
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
          modifiable={encoreModifiable(m.quand)}
          maximum={500}
          onModifier={(t) => onModifier(m.id, t)}
          onRetirer={() => onRetirer(m.id)}
          onFermer={() => {
            setActions(null)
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
