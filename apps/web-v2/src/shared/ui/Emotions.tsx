/**
 * QUOI     — les émotions d'un objet du camp (maquette « Une émotion partout », 17/12) : `Signe` (le
 *            dessin d'une réaction), `Palette` (les neuf choix, au-dessus du bouton ;
 *            et, pour un message, un petit menu dessous, comme Telegram) et
 *            `PastilleEmotions` (les trois plus données et le total, sous un mot, un haut fait, un
 *            message). Un toucher applaudit, un appui long choisit (`useReagir`).
 * POURQUOI — Uriel, 17/12 : « une émotion partout, l'applaudissement par défaut ». La pastille prend la
 *            couleur du texte autour d'elle : elle se pose sur le feu comme sur le parchemin.
 * ATTENTION — la palette se rend dans `document.body`, au-dessus de tout ; son voile la ferme.
 */
import { createPortal } from 'react-dom'
import amuse from '@/assets/ui/reaction-amuse.svg'
import applaudir from '@/assets/ui/reaction-applaudir.svg'
import bisou from '@/assets/ui/reaction-bisou.svg'
import emerveille from '@/assets/ui/reaction-emerveille.svg'
import emu from '@/assets/ui/reaction-emu.svg'
import merci from '@/assets/ui/reaction-merci.svg'
import songeur from '@/assets/ui/reaction-songeur.svg'
import surpris from '@/assets/ui/reaction-surpris.svg'
import triste from '@/assets/ui/reaction-triste.svg'
import { useReagir } from '@/shared/hooks/useReagir'
import {
  REACTIONS,
  lesPlusDonnees,
  total,
  type CleReaction,
  type Emotions,
  type Reacteur,
} from '@/shared/lib/emotions'
import { Avatar } from './Avatar'
import styles from './Emotions.module.css'

const CHOIX_PX = 36
const BORD_PX = 6 // le tour de la palette
const MARGE_PX = 8
const ECART_PX = 4 // entre la palette et le menu
const BORD_MENU_PX = 4
const LIGNE_PX = 44
const PERSONNES_VUES = 5 // au-delà, la liste défile

// Les neuf réactions dessinées de la maquette « Tour du feu » (20/12), à la place des émojis.
const DESSINS: Record<CleReaction, string> = {
  applaudir,
  amuse,
  songeur,
  bisou,
  surpris,
  triste,
  emu,
  merci,
  emerveille,
}

export function Signe({ cle }: { cle: CleReaction }) {
  return <img className={styles.signe} src={DESSINS[cle]} alt="" />
}

export function Palette({
  ancre,
  mienne,
  onChoisir,
  onFermer,
  menu = [],
  personnes = [],
}: {
  ancre: DOMRect
  mienne: CleReaction | null
  onChoisir?: ((cle: CleReaction | null) => void) | undefined // absent : sa propre nouvelle, on lit seulement
  onFermer: () => void
  menu?: { nom: string; icone: string; faire: () => void }[] // sous l'objet : copier, modifier…
  personnes?: Reacteur[] // qui a réagi, sous les émotions (Uriel, 21/12)
}) {
  // Centrée au-dessus du bouton, le menu collé dessous (comme Telegram : ils cachent l'objet s'il le
  // faut), le tout sans sortir de l'écran.
  const largeur = REACTIONS.length * CHOIX_PX + 2 * BORD_PX
  const hauteur = onChoisir ? CHOIX_PX + 2 * BORD_PX : 0
  const lignes = menu.length + Math.min(personnes.length, PERSONNES_VUES)
  const sousMenu = lignes > 0 ? ECART_PX + lignes * LIGNE_PX + 2 * BORD_MENU_PX : 0
  const centre = ancre.left + ancre.width / 2 - largeur / 2
  const left = Math.max(MARGE_PX, Math.min(centre, window.innerWidth - largeur - MARGE_PX))
  const top = Math.max(
    MARGE_PX,
    Math.min(ancre.top - hauteur - MARGE_PX, window.innerHeight - hauteur - sousMenu - MARGE_PX),
  )
  return createPortal(
    <>
      <button
        type="button"
        className={styles.voile}
        aria-label="Fermer les émotions"
        onClick={onFermer}
      />
      {onChoisir && (
        <div
          role="group"
          aria-label="Choisir une émotion"
          className={styles.palette}
          style={{ '--x': `${String(left)}px`, '--y': `${String(top)}px` }}
        >
          {REACTIONS.map((r) => (
            <button
              key={r.cle}
              type="button"
              className={styles.choix}
              aria-label={r.nom}
              aria-pressed={mienne === r.cle}
              onClick={() => {
                onChoisir(mienne === r.cle ? null : r.cle)
                onFermer()
              }}
            >
              <Signe cle={r.cle} />
            </button>
          ))}
        </div>
      )}
      {lignes > 0 && (
        <div
          role={menu.length > 0 ? 'menu' : undefined}
          className={styles.menu}
          style={{
            '--x': `${String(left)}px`,
            '--y': `${String(top + hauteur + ECART_PX)}px`,
          }}
        >
          {menu.map((action) => (
            <button
              key={action.nom}
              type="button"
              role="menuitem"
              className={styles.action}
              style={{ '--icone': `url("${action.icone}")` }}
              onClick={() => {
                onFermer()
                action.faire()
              }}
            >
              {action.nom}
            </button>
          ))}
          {personnes.length > 0 && (
            <ul className={styles.personnes} aria-label="Ils ont réagi">
              {personnes.map((p) => (
                <li key={p.id} className={styles.personne}>
                  <Avatar url={p.avatar} nom={p.nom} taille="mini" />
                  <span className={styles.nomPersonne}>{p.nom}</span>
                  <Signe cle={p.emotion} />
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </>,
    document.body,
  )
}

// Sans `onChoisir` (son propre haut fait), la pastille se lit seulement, et se tait à zéro.
export function PastilleEmotions({
  emotions,
  nom,
  onChoisir,
  personnes = [],
}: {
  emotions: Emotions
  nom: string // « au mot de Luna » : complète « Applaudir … »
  onChoisir?: (cle: CleReaction | null) => void
  personnes?: Reacteur[] // qui a réagi : sous les émotions, à l'appui long ou au clic droit
}) {
  const reagir = useReagir(emotions.mienne, (cle) => onChoisir?.(cle))
  const n = total(emotions)
  const signes = lesPlusDonnees(emotions)
  const contenu = (
    <>
      {(signes.length > 0 ? signes : (['applaudir'] as const)).map((cle) => (
        <Signe key={cle} cle={cle} />
      ))}
      {n > 0 && <span className={styles.nombre}>{n}</span>}
    </>
  )
  // Sa propre nouvelle : la pastille ne réagit pas, mais l'appui long montre qui a réagi.
  if (!onChoisir && personnes.length === 0)
    return n > 0 && <span className={styles.pastille}>{contenu}</span>
  return (
    <>
      <button
        type="button"
        className={styles.pastille}
        aria-label={
          onChoisir
            ? `Applaudir ${nom} (${String(n)}), appui long pour une autre émotion`
            : `${String(n)} réactions, appui long pour voir qui`
        }
        aria-pressed={emotions.mienne !== null}
        {...reagir.bouton}
      >
        {contenu}
      </button>
      {reagir.ancre && (
        <Palette
          ancre={reagir.ancre}
          mienne={emotions.mienne}
          onChoisir={onChoisir && reagir.choisir}
          onFermer={reagir.fermer}
          personnes={personnes}
        />
      )}
    </>
  )
}
