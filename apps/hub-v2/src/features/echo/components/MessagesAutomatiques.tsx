/**
 * QUOI     — « Messages automatiques » d'Écho : ce qui part tout seul, à qui, et quand. À gauche les parcours (les
 *            trois suites du Hub et la première réponse), à droite celui qu'on a choisi.
 * POURQUOI — Uriel voulait voir les parcours et leurs déclencheurs, un à la fois, sans tout empiler.
 */
import { Fragment, useState } from 'react'
import { useMessagesAutomatiques } from '../hooks/useMessagesAutomatiques'
import { PARCOURS, vueDesParcours, type CleParcours } from '../lib/parcours'
import { Pastille } from './Pastille'
import styles from './MessagesAutomatiques.module.css'
import { BarreEcho } from './PageEcho'
import { UnParcours } from './UnParcours'

export function MessagesAutomatiques() {
  const gestes = useMessagesAutomatiques()
  const [choisi, setChoisi] = useState<CleParcours>('bienvenue')
  const vues = vueDesParcours(gestes.suites.data, gestes.message.data)
  const vue = vues.find((v) => v.cle === choisi) ?? vues[0]
  const description = PARCOURS.find((p) => p.cle === vue?.cle)

  return (
    <>
      <BarreEcho titre="Messages automatiques" />
      <div className={styles.page}>
        <p className={styles.intro}>Ce qui part tout seul, à qui, et quand.</p>
        {gestes.suites.error && <p role="alert" className={styles.alerte}>{gestes.suites.error.message}</p>}
        {gestes.message.error && <p role="alert" className={styles.alerte}>{gestes.message.error.message}</p>}
        {(gestes.suites.isPending || gestes.message.isPending) && vues.length === 0 && <p className={styles.alerte}>Chargement…</p>}

        {vues.length > 0 && (
          <>
            <nav className={styles.liste} aria-label="Les parcours">
              <p className={styles.titreListe}>Les parcours</p>
              {vues.map((v) => {
                const suite = PARCOURS.find((p) => p.cle === v.cle)?.suite
                return (
                  <Fragment key={v.cle}>
                    {suite && <div className={styles.suiteDe}>↳ {suite}</div>}
                    <button type="button" className={styles.parcours} aria-current={v.cle === vue?.cle} onClick={() => { setChoisi(v.cle) }}>
                      <span className={styles.nomDuParcours}>{v.nom}</span>
                      <span className={styles.etat}>
                        <Pastille ton={v.actif ? 'ok' : 'neutre'} point>{v.actif ? 'Allumée' : 'Éteinte'}</Pastille>
                        {` · ${v.etapes.length === 0 ? 'aucun e-mail' : `${String(v.etapes.length)} e-mail${v.etapes.length > 1 ? 's' : ''}`}`}
                      </span>
                    </button>
                  </Fragment>
                )
              })}
            </nav>
            {vue && description && <UnParcours key={vue.cle} vue={vue} description={description} message={gestes.message.data} gestes={gestes} />}
          </>
        )}

        <p className={styles.pied}>
          Quoi qu’il arrive, trois choses se font toujours seules : un rebond ou une plainte retire l’accord, un message « desabonnement » aussi, et une absence ou un robot qui répond est rangé à part, sans réponse.
        </p>
      </div>
    </>
  )
}
