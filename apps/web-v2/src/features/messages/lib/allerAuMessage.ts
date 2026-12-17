/**
 * QUOI     — toucher la citation d'une réponse remonte au message cité, qui s'éclaire un instant.
 * POURQUOI — comme dans une messagerie (Uriel, 17/12, migration 636). Un message trop ancien pour
 *            être affiché (au-delà de ce qu'on a remonté) ne bouge rien.
 */
export const idDuMessage = (id: number) => `message-${String(id)}`

export function allerAuMessage(id: number) {
  const ligne = document.getElementById(idDuMessage(id))
  if (!ligne) return
  ligne.scrollIntoView({ block: 'center', behavior: 'smooth' })
  ligne.animate(
    [
      { backgroundColor: 'color-mix(in srgb, var(--color-accent) 18%, transparent)' },
      { backgroundColor: 'transparent' },
    ],
    { duration: 1600, easing: 'ease-out' },
  )
}
