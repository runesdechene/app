// La fonction resend-webhook d'Écho (@runesdechene/echo), branchée sur le Hub (../echo-brancher.ts).
import '../echo-brancher'
export { resendWebhook as default } from '@runesdechene/echo/serveur'

export const config = {
  path: '/.netlify/functions/resend-webhook',
}
