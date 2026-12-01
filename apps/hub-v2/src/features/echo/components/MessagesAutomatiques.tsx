/**
 * QUOI     — l'en-tête des messages automatiques d'Écho et le message de « première réponse » ; les suites
 *            (Bienvenue…) du Hub viennent dessous, dans la même page (routeur).
 */
import { PageEcho } from './PageEcho'
import { PremiereReponse } from './PremiereReponse'

export function MessagesAutomatiques() {
  return (
    <PageEcho titre="Messages automatiques">
      <PremiereReponse />
    </PageEcho>
  )
}
