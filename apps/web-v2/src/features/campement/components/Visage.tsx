/**
 * QUOI     — le visage d'une quête : l'emblème pour la marque, le portrait de son auteur sinon.
 */
import embleme from '@/assets/ui/embleme.png'
import { Avatar } from '@/shared/ui/Avatar'
import type { Quete } from '../api/quetes'
import styles from './Tableau.module.css'

export function Visage({ quete: q }: { quete: Quete }) {
  if (q.marque) return <img className={styles.embleme} src={embleme} alt="" />
  return <Avatar url={q.auteur.avatar} nom={q.auteur.nom} taille="petit" />
}
