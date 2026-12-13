// La fonction missives-desabonnement d'Écho (@runesdechene/echo), branchée sur le Hub (../echo-brancher.ts).
import '../echo-brancher'
export { missivesDesabonnement as default } from '@runesdechene/echo/serveur'

export const config = {
  path: '/.netlify/functions/missives-desabonnement',
}
