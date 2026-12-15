/**
 * QUOI     — la courbe d'un vocal (n barres, de 0 à 1) tirée de ses échantillons, et sa durée en
 *            « m:ss ».
 * POURQUOI — on dessine le vrai son, pas un motif : un rire et un silence ne se ressemblent pas.
 */
export function pics(echantillons: Float32Array, n: number): number[] {
  const pas = Math.max(1, Math.floor(echantillons.length / n))
  const hauts = Array.from({ length: n }, (_, i) => {
    let max = 0
    for (let j = i * pas; j < Math.min((i + 1) * pas, echantillons.length); j++) {
      max = Math.max(max, Math.abs(echantillons[j] ?? 0))
    }
    return max
  })
  const plusHaut = Math.max(...hauts)
  return hauts.map((h) => (plusHaut > 0 ? h / plusHaut : 0))
}

export function minutes(secondes: number) {
  const s = Math.round(secondes)
  return `${String(Math.floor(s / 60))}:${String(s % 60).padStart(2, '0')}`
}
