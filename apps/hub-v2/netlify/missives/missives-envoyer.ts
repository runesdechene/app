// La fonction missives-envoyer d'Écho (@runesdechene/echo), branchée sur le Hub (../echo-brancher.ts).
import '../echo-brancher'
export { missivesEnvoyer as default } from '@runesdechene/echo/serveur'

export const config = {
  path: '/.netlify/functions/missives-envoyer',
}
