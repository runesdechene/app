/**
 * QUOI     — les récits du Campement posés sur la carte (mig 619) : le portrait du conteur et le
 *            titre, dans le coin où il l'a relié ; un toucher ouvre le récit dans le fil.
 * POURQUOI — l'habit des Actifs (`marquesActifs.module.css`) : ce sont des personnes qui racontent.
 */
import { useQuery } from '@tanstack/react-query'
import type { Map as Carte, Marker } from 'maplibre-gl'
import { useEffect } from 'react'
import { useNavigate } from 'react-router'
import { aLaTaille } from '@/shared/lib/image'
import { maplibregl } from '@/shared/lib/maplibre'
import { fetchRecitsSurLaCarte, type RecitSurLaCarte } from '../api/recits'
import styles from '../lib/marquesActifs.module.css'

function marque(r: RecitSurLaCarte, ouvrir: () => void) {
  const element = document.createElement('div')
  element.className = styles.actif ?? ''
  const bouton = document.createElement('button')
  bouton.type = 'button'
  bouton.className = styles.portrait ?? ''
  bouton.setAttribute('aria-label', `Le récit de ${r.auteur.nom} : ${r.titre}`)
  if (r.auteur.avatar) {
    const img = document.createElement('img')
    img.src = aLaTaille(r.auteur.avatar, 36)
    img.alt = ''
    bouton.append(img)
  } else {
    bouton.textContent = r.auteur.nom.charAt(0).toUpperCase()
  }
  const etiquette = document.createElement('span')
  etiquette.className = styles.etiquette ?? ''
  const titre = document.createElement('span')
  titre.className = styles.nom ?? ''
  titre.textContent = r.titre
  const qui = document.createElement('span')
  qui.className = styles.titre ?? ''
  qui.textContent = `Récit de ${r.auteur.nom}`
  etiquette.append(titre, qui)
  element.append(bouton, etiquette)
  // Le toucher ne descend pas jusqu'à la carte (sinon le lieu dessous s'ouvrirait aussi).
  element.addEventListener('click', (e) => {
    e.stopPropagation()
    ouvrir()
  })
  return element
}

export function useRecitsSurLaCarte(carte: Carte | null) {
  const navigate = useNavigate()
  const { data: recits } = useQuery({
    queryKey: ['carte', 'recits'],
    queryFn: fetchRecitsSurLaCarte,
    enabled: !!carte,
  })

  useEffect(() => {
    if (!carte || !recits) return
    const marques: Marker[] = recits.map((r) =>
      new maplibregl.Marker({
        element: marque(r, () => void navigate(`/campement?recit=${r.id}`)),
      })
        .setLngLat([r.lng, r.lat])
        .addTo(carte),
    )
    return () => {
      for (const m of marques) m.remove()
    }
  }, [carte, recits, navigate])
}
