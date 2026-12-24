/**
 * QUOI     — la courbe et la durée d'un vocal, lues une fois dans le fichier lui-même.
 * POURQUOI — un vocal enregistré dans Chrome (webm) n'annonce pas sa durée à `<audio>` ; le
 *            décoder la donne à coup sûr, et la courbe avec. Un vocal du camp pèse quelques Ko.
 */
import { useQuery } from '@tanstack/react-query'
import { pics } from '@/shared/lib/onde'

export const BARRES = 20 // maquette

async function lireOnde(src: string) {
  const reponse = await fetch(src)
  if (!reponse.ok) throw new Error(`vocal ${String(reponse.status)}`)
  // Un contexte hors ligne : décoder sans rien jouer, sans attendre un geste.
  const son = await new OfflineAudioContext(1, 1, 44100).decodeAudioData(
    await reponse.arrayBuffer(),
  )
  return { duree: son.duration, pics: pics(son.getChannelData(0), BARRES) }
}

export function useOnde(src: string) {
  return useQuery({
    queryKey: ['onde', src],
    queryFn: () => lireOnde(src),
    staleTime: Infinity,
    retry: false, // un navigateur qui ne sait pas décoder ce format ne saura pas mieux au second essai
  }).data
}
