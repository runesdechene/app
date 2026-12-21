/**
 * QUOI     — le Panthéon, second onglet de la feuille du feu (maquette « Tour du feu », 20/12) : le
 *            nombre de Porteurs, l'éventail des motifs du premier collectionneur, le classement des
 *            collections, puis les trois premiers Porteurs et ceux qui les ont suivis.
 * POURQUOI — on voit d'un regard qui porte le plus de Fragments, et depuis quand on porte.
 */
import { Avatar } from '@/shared/ui/Avatar'
import type { Motif, Porteur } from '../api/pantheon'
import { usePantheon } from '../hooks/usePantheon'
import { jourDe, nomDe, phraseDesTrois, phraseDuPremier } from '../lib/pantheon'
import styles from './Pantheon.module.css'

export function Pantheon() {
  const pantheon = usePantheon()
  if (!pantheon) return null
  const [premier, ...suivants] = pantheon.collections
  const trois = pantheon.anciens.slice(0, 3)
  const images = new Map(pantheon.motifs.map((m) => [m.id, m.image]))
  return (
    <div className={styles.pantheon}>
      <p className={styles.combien}>
        <strong className={styles.nombre}>{pantheon.porteurs}</strong>Porteurs validés
      </p>

      {premier && (
        <>
          <Eventail premier={premier} motifs={pantheon.motifs} />
          <div className={styles.premier}>
            <span className={styles.medaille}>
              <Avatar url={premier.avatar} nom={premier.nom} taille="grand" />
            </span>
            <h3 className={styles.nom}>{nomDe(premier)}</h3>
            <p className={styles.phrase}>
              {phraseDuPremier(premier, pantheon.motifs).map((ligne) => (
                <span key={ligne} className={styles.ligneDePhrase}>
                  {ligne}
                </span>
              ))}
            </p>
          </div>
          <ol className={styles.liste}>
            {suivants.map((p) => (
              <Rang key={p.id} porteur={p} valeur={String(p.nombre)}>
                <span className={styles.cartes}>
                  {p.motifs.map((id) => (
                    <i
                      key={id}
                      className={styles.carte}
                      style={{ '--motif': `url("${images.get(id) ?? ''}")` }}
                    />
                  ))}
                </span>
              </Rang>
            ))}
          </ol>
        </>
      )}

      {trois.length > 0 && (
        <>
          <div className={styles.premier} data-trois>
            <span className={styles.trois}>
              {trois.map((p) => (
                <span key={p.id} className={styles.medaille}>
                  <Avatar url={p.avatar} nom={p.nom} taille="grand" />
                </span>
              ))}
            </span>
            <h3 className={styles.nom}>Les trois premiers</h3>
            <p className={styles.phrase}>{phraseDesTrois(trois)}</p>
          </div>
          <ol className={styles.liste}>
            {pantheon.anciens.slice(3).map((p) => (
              <Rang key={p.id} porteur={p} valeur={jourDe(p.depuis)} />
            ))}
          </ol>
        </>
      )}
    </div>
  )
}

// L'éventail : les motifs du premier, puis, en pointillé, ceux qui lui manquent.
function Eventail({ premier, motifs }: { premier: Porteur; motifs: Motif[] }) {
  const ordre = [
    ...motifs.filter((m) => premier.motifs.includes(m.id)),
    ...motifs.filter((m) => !premier.motifs.includes(m.id)),
  ]
  const milieu = (ordre.length - 1) / 2
  return (
    <div className={styles.eventail} aria-hidden="true">
      {ordre.map((m, i) => (
        <i
          key={m.id}
          className={styles.feuillet}
          data-manque={premier.motifs.includes(m.id) ? undefined : true}
          style={{ '--k': String(i - milieu), '--motif': `url("${m.image ?? ''}")` }}
        />
      ))}
    </div>
  )
}

function Rang({
  porteur: p,
  valeur,
  children,
}: {
  porteur: Porteur
  valeur: string
  children?: React.ReactNode
}) {
  return (
    <li className={styles.rang} data-moi={p.moi || undefined}>
      <small className={styles.numero}>{p.rang}</small>
      <Avatar url={p.avatar} nom={p.nom} taille="petit" />
      <span className={styles.qui}>
        <b className={styles.prenom}>{nomDe(p)}</b>
        {children}
      </span>
      <strong className={styles.valeur}>{valeur}</strong>
    </li>
  )
}
