/**
 * QUOI     — un message du Registre : le portrait, le nom, le texte et ses « @Nom », l'heure à
 *            droite ; et ses cœurs — un par personne, et l'on voit qui a aimé (migration 410).
 * POURQUOI — Uriel, 02/10 : « un seul like, mais on voit qui a liké — plus fort », et on peut le
 *            retirer. La colonne reste dense : sur PC, un cœur remplace l'heure au survol — sur
 *            chaque message, même déjà aimé par d'autres, tant que je n'ai pas aimé (05/10) ; au
 *            téléphone, un double toucher sur le message l'allume (il ne l'éteint jamais : on ne
 *            retire pas un cœur en tapotant). Sous le texte, une gélule : les portraits de qui a
 *            aimé (ils ouvrent la liste), puis le cœur et le nombre, qu'on allume ou éteint.
 *            Jamais « 0 ». Son propre message s'aime aussi : « ça peut arriver » (05/10).
 *            Le sien s'ouvre d'un appui long (ou d'un clic droit) : le modifier dans ses 15 minutes,
 *            le retirer (11/10, migration 502). Retiré, il laisse « Message retiré », sans cœur.
 *            Une réponse à un mot du coin du feu le cite sous le nom (migration 629).
 */
import { Fragment, useRef, useState } from 'react'
import { Link } from 'react-router'
import { useEnvols } from '@/shared/hooks/useEnvols'
import { teinteCompagnie } from '@/shared/lib/teinte'
import { Avatar } from '@/shared/ui/Avatar'
import { Envols } from '@/shared/ui/Envols'
import { Feuille } from '@/shared/ui/Feuille'
import type { Mention, Message } from '../api/lireRegistre'
import { useAppuiLong } from '../hooks/useAppuiLong'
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
  aimeEnCours,
  onAimer,
  onModifier,
  onRetirer,
}: {
  message: Message
  suite: boolean // la suite d'un même auteur : ni portrait ni nom
  prefixe: string | null // « [Bug & Suggestions] », « [Le Lys de Fer] » devant le texte
  aimeEnCours: boolean | undefined // mon cœur parti, pas encore compté par la base
  onAimer: (id: number, aime: boolean) => void
  onModifier: (id: number, texte: string) => Promise<void>
  onRetirer: (id: number) => Promise<void>
}) {
  const { envols, lancer, finir } = useEnvols()
  const dernierToucher = useRef<number | null>(null)
  const [liste, setListe] = useState(false)
  const [actions, setActions] = useState(false)
  const texte = m.texte
  const appui = useAppuiLong(
    m.moi && texte !== null
      ? () => {
          setActions(true)
        }
      : null,
  )
  const aime = aimeEnCours ?? m.aime
  const nombre = m.coeurs.length + (aime === m.aime ? 0 : aime ? 1 : -1)
  const nom = `Aimer le message de ${m.auteur.nom}`

  const basculer = () => {
    onAimer(m.id, !aime)
    if (!aime) lancer()
  }

  return (
    <li
      className={[suite ? styles.suite : styles.message, m.mentionneMoi && styles.mentionne]
        .filter(Boolean)
        .join(' ')}
      data-canal={m.canalCouleur === null ? m.canal : 'compagnie'}
      style={m.canalCouleur === null ? undefined : teinteCompagnie(m.canalCouleur)}
      {...appui}
      onPointerUp={(e) => {
        appui.onPointerUp?.()
        if (aime || texte === null || e.pointerType === 'mouse') return
        const avant = dernierToucher.current
        if (avant !== null && e.timeStamp - avant < DOUBLE_TOUCHER_MS) {
          dernierToucher.current = null
          basculer()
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
        {m.cite && (
          <span className={styles.cite}>
            <strong>{m.cite.nom}</strong> · {m.cite.texte ?? 'un vocal'}
          </span>
        )}
        {prefixe && <span className={styles.prefixe}>{prefixe} </span>}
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

      {/* Sur PC, au survol, le cœur prend la place de l'heure — tant que je n'ai pas aimé. */}
      {!aime && texte !== null && (
        <button type="button" className={styles.aimer} aria-label={nom} onClick={basculer}>
          <span className={styles.coeur} aria-hidden="true" />
          <Envols envols={envols} onFin={finir} />
        </button>
      )}

      {nombre > 0 && (
        <div className={styles.coeurs}>
          <button
            type="button"
            className={styles.qui}
            aria-label={`Voir qui a aimé (${String(nombre)})`}
            title={m.coeurs.map((p) => p.nom).join(', ')}
            onClick={() => {
              setListe(true)
            }}
          >
            {m.coeurs.slice(0, PORTRAITS).map((p) => (
              <Avatar key={p.id} url={p.avatar} nom={p.nom} taille="mini" />
            ))}
          </button>
          <button
            type="button"
            className={styles.basculer}
            aria-label={`${nom} (${String(nombre)})`}
            aria-pressed={aime}
            onClick={basculer}
          >
            <span className={styles.coeur} aria-hidden="true" />
            {nombre}
          </button>
        </div>
      )}

      {actions && texte !== null && (
        <FeuilleMessage
          texte={texte}
          modifiable={encoreModifiable(m.quand)}
          maximum={500}
          onModifier={(t) => onModifier(m.id, t)}
          onRetirer={() => onRetirer(m.id)}
          onFermer={() => {
            setActions(false)
          }}
        />
      )}

      {liste && (
        <Feuille
          titre="Ils ont aimé"
          onFermer={() => {
            setListe(false)
          }}
        >
          <ul className={styles.liste}>
            {m.coeurs.map((p) => (
              <li key={p.id}>
                <Link className={styles.personne} to={`/messages/explorateur/${p.id}`}>
                  <Avatar url={p.avatar} nom={p.nom} taille="mini" />
                  {p.nom}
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
