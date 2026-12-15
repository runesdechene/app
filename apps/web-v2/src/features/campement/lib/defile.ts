/**
 * QUOI     — quand le fil cesse de s'arrêter à chaque écran : une fois entré dans le camp.
 * POURQUOI — le camp est plus haut que l'écran ; avec des arrêts, le téléphone y retombe sur un
 *            arrêt à chaque geste, et le défilement rame. On se raccroche aux récits à mi-hauteur
 *            du dernier : l'arrêt le plus proche est alors ce récit, pas le haut du camp.
 */
export function defileLibre(haut: number, debutDuCamp: number, ecran: number, libre: boolean) {
  if (haut >= debutDuCamp) return true
  if (haut < debutDuCamp - ecran / 2) return false
  return libre
}
