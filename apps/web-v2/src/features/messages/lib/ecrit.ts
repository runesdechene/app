/**
 * QUOI     — la phrase de qui écrit, sous le fil du Registre : « Gautier écrit… ».
 * POURQUOI — au-delà de deux, les noms s'allongent pour rien : « Plusieurs personnes écrivent… ».
 */
export function quiEcrit(noms: string[]): string | null {
  const [premier, second] = noms
  if (premier === undefined) return null
  if (second === undefined) return `${premier} écrit…`
  if (noms.length === 2) return `${premier} et ${second} écrivent…`
  return 'Plusieurs personnes écrivent…'
}
