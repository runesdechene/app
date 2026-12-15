/**
 * QUOI     — « Trouver sur la carte » (fiche d'un lieu), « Les chercher sur la carte » (énigmes),
 *            « Carte » d'un récit du Campement arrivent par l'adresse : /carte?centre=lat,lng[,zoom].
 *            La carte vole jusque-là, puis l'adresse redevient /carte (sans historique).
 * ATTENTION — `pret` : le tiroir mesuré, sinon son décalage couperait le vol (MapLibre ne tient
 *            qu'un mouvement à la fois).
 */
import type { Map as Carte } from 'maplibre-gl'
import { useEffect } from 'react'
import { useSearchParams } from 'react-router'
import { lireCentre } from '../lib/centre'

export function useVolDemande(carte: Carte | null, pret: boolean) {
  const [recherche, setRecherche] = useSearchParams()
  const centre = recherche.get('centre')
  useEffect(() => {
    if (!carte || !centre || !pret) return
    const vise = lireCentre(centre)
    if (vise) carte.flyTo({ center: [vise.lng, vise.lat], zoom: vise.zoom })
    setRecherche({}, { replace: true })
  }, [carte, centre, pret, setRecherche])
}
