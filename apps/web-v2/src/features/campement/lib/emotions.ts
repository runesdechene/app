/**
 * QUOI     — les huit émotions d'un récit (migration 613), leur émoji et leur nom.
 * POURQUOI — les émotions sombres ont leur place : une injustice, un saccage se racontent aussi
 *            (Uriel, 14/12). La base garde la clé ; le nom s'écrit ici.
 */
export const EMOTIONS = [
  { cle: 'emerveille', emoji: '🤩', nom: 'émerveillé' },
  { cle: 'intrigue', emoji: '🤔', nom: 'intrigué' },
  { cle: 'emu', emoji: '🥹', nom: 'ému' },
  { cle: 'fier', emoji: '😌', nom: 'fier' },
  { cle: 'songeur', emoji: '💭', nom: 'songeur' },
  { cle: 'amuse', emoji: '😄', nom: 'amusé' },
  { cle: 'en_colere', emoji: '😠', nom: 'en colère' },
  { cle: 'degoute', emoji: '🤢', nom: 'dégoûté' },
] as const

export type CleEmotion = (typeof EMOTIONS)[number]['cle']

export const emotionDe = (cle: string | null) => EMOTIONS.find((e) => e.cle === cle) ?? null
