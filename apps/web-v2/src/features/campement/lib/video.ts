/**
 * QUOI     — une vidéo choisie pour un récit : une minute au plus, 50 Mo au plus, dans un format
 *            que la base accepte (mig 619).
 * POURQUOI — la durée, seul le navigateur la connaît : il lit l'en-tête du fichier.
 */
export const VIDEO_TYPES = ['video/mp4', 'video/webm', 'video/quicktime']
const DUREE_MAX = 61 // secondes : une minute, et la seconde qu'un téléphone ajoute
const POIDS_MAX = 50 * 1024 * 1024

function duree(fichier: File) {
  return new Promise<number>((resolve, reject) => {
    const v = document.createElement('video')
    v.preload = 'metadata'
    v.onloadedmetadata = () => {
      URL.revokeObjectURL(v.src)
      resolve(v.duration)
    }
    v.onerror = () => {
      reject(new Error('vidéo illisible'))
    }
    v.src = URL.createObjectURL(fichier)
  })
}

// Rend la raison du refus, ou null si la vidéo convient.
export async function refusVideo(fichier: File): Promise<string | null> {
  if (!VIDEO_TYPES.includes(fichier.type)) return 'Ce format de vidéo n’est pas pris : mp4 ou mov.'
  if (fichier.size > POIDS_MAX) return 'Trop lourde : 50 Mo au plus.'
  const d = await duree(fichier).catch(() => Infinity)
  return d > DUREE_MAX ? 'Trop longue : une minute au plus.' : null
}
