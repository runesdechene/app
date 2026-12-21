/**
 * QUOI     — la feuille d'une quête, dans la bulle du tableau : son camp de base, public (maquette du
 *            21/12, validée) — sa photo, son titre, qui la propose, sa description, le rendez-vous,
 *            qui en est, « J'en suis » (ou « Modifier ma quête »), puis « On s'organise », le même
 *            carnet que sous un récit.
 * POURQUOI — une quête se fait souvent à plusieurs : on s'y organise en public, sous la quête, pas
 *            en groupe privé (Uriel, 21/12 : « de la vie publique, pas des conspirateurs »).
 */
import calendrier from '@/assets/ui/calendrier.svg'
import croix from '@/assets/ui/croix.svg'
import lieu from '@/assets/ui/lieu.svg'
import { aLaTaille } from '@/shared/lib/image'
import { Avatar } from '@/shared/ui/Avatar'
import { Carnet } from '@/shared/ui/Carnet'
import type { Quete } from '../api/quetes'
import { useCarnetDeQuete } from '../hooks/useCarnetDeQuete'
import { useGestesDesQuetes } from '../hooks/useQuetes'
import { dater, heureDe, partantsDe, signature } from '../lib/quetes'
import { Visage } from './Visage'
import styles from './Tableau.module.css'
import camp from './FeuilleDeQuete.module.css'

export function FeuilleDeQuete({
  quete: q,
  onRetour,
  onModifier,
}: {
  quete: Quete
  onRetour: () => void
  onModifier: () => void
}) {
  const { partant } = useGestesDesQuetes()
  const carnet = useCarnetDeQuete(q.id)
  const jour = [dater(q), q.rdv.heure && heureDe(q.rdv.heure)].filter(Boolean).join(', ')
  const rdv = q.rdv.heure || q.rdv.lieu || q.rdv.mot
  return (
    <>
      <article
        className={[styles.feuille, camp.base].join(' ')}
        data-photo={q.photo ? true : undefined}
      >
        <Retour onRetour={onRetour} />
        {q.photo && <img className={styles.paysage} src={aLaTaille(q.photo, 720)} alt="" />}
        <h2 className={styles.titreQuete} data-seul={q.photo ? undefined : true}>
          {q.titre}
        </h2>
        <div className={styles.qui}>
          <Visage quete={q} />
          <span>{signature(q)}</span>
        </div>
        {q.description && <p className={styles.description}>{q.description}</p>}

        {rdv && (
          <div className={camp.rdv}>
            {jour && (
              <p className={camp.ligne}>
                <i className={camp.picto} style={{ '--icone': `url("${calendrier}")` }} />
                {jour}
              </p>
            )}
            {q.rdv.lieu && (
              <p className={camp.ligne}>
                <i className={camp.picto} style={{ '--icone': `url("${lieu}")` }} />
                {q.rdv.lieu}
              </p>
            )}
            {q.rdv.mot && <p className={camp.mot}>{q.rdv.mot}</p>}
          </div>
        )}

        {q.partants.length > 0 && (
          <div className={camp.partants}>
            <span className={camp.visages}>
              {q.partants.map((p) => (
                <Avatar key={p.id} url={p.avatar} nom={p.nom} taille="mini" />
              ))}
            </span>
            <span>{partantsDe(q)}</span>
          </div>
        )}
      </article>

      {q.mienne ? (
        <button type="button" className={styles.lancer} onClick={onModifier}>
          Modifier ma quête
        </button>
      ) : q.enSuis ? (
        <button
          type="button"
          className={camp.enSuis}
          aria-pressed
          disabled={partant.isPending}
          onClick={() => {
            partant.mutate(q.id)
          }}
        >
          Tu en es · tu seras prévenu du moindre changement
        </button>
      ) : (
        <button
          type="button"
          className={styles.lancer}
          disabled={partant.isPending}
          onClick={() => {
            partant.mutate(q.id)
          }}
        >
          J’en suis
        </button>
      )}

      {carnet.carnet && (
        <div className={camp.discussion}>
          <Carnet
            carnet={carnet.carnet}
            actions={{
              ecrire: carnet.ecrire.mutate,
              enCours: carnet.ecrire.isPending,
              erreur: carnet.ecrire.error,
              aimer: carnet.aimer,
              effacer: carnet.effacer,
            }}
            titre="On s’organise"
            chapo="Tout le camp lit ; chacun peut s’y joindre."
            indication="Un mot pour s’organiser…"
          />
        </div>
      )}
    </>
  )
}

export function Retour({ onRetour }: { onRetour: () => void }) {
  return (
    <button
      type="button"
      className={styles.retour}
      aria-label="Retour au tableau"
      onClick={onRetour}
    >
      <i className={styles.picto} style={{ '--icone': `url("${croix}")` }} />
    </button>
  )
}
