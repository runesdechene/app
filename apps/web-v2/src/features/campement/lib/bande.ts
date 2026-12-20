/**
 * QUOI     — qui est dans la bande du Registre du camp : les gens avec qui on a déjà parlé, les
 *            non-lus en tête, puis du dernier échange au plus ancien. Quelqu'un de nouveau qu'on
 *            ouvre (« Lui écrire ») y entre aussitôt, en tête.
 * POURQUOI — plan du 20/12, tranche 3 : la bande montre mes conversations, pas qui passe.
 */
export type Conversation = {
  id: string
  nom: string
  avatar: string | null
  nonLus: number
  quand: string // le dernier échange
}

export function laBande(conversations: Conversation[], nouveau: Conversation | null) {
  const rangees = [...conversations].sort(
    (a, b) =>
      Number(b.nonLus > 0) - Number(a.nonLus > 0) || Date.parse(b.quand) - Date.parse(a.quand),
  )
  return nouveau && !conversations.some((c) => c.id === nouveau.id)
    ? [nouveau, ...rangees]
    : rangees
}
