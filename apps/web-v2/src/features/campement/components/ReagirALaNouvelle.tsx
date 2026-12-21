/**
 * QUOI     — la pastille d'émotions d'une nouvelle du camp, dans la une comme dans le fil.
 * POURQUOI — on ne s'applaudit pas soi-même : sur sa propre nouvelle, le compte se lit sans bouton.
 */
import { useMoi } from '@/shared/hooks/useMoi'
import type { CleReaction } from '@/shared/lib/emotions'
import { PastilleEmotions } from '@/shared/ui/Emotions'
import type { Nouvelle } from '../api/lireCamp'
import { useReagirAuFait } from '../hooks/useCamp'

export function ReagirALaNouvelle({ nouvelle: n }: { nouvelle: Nouvelle }) {
  const reagir = useReagirAuFait()
  const moi = useMoi()?.id
  return (
    <PastilleEmotions
      emotions={n.emotions}
      nom={n.qui.nom}
      personnes={n.reactions}
      {...(n.qui.id !== moi && {
        onChoisir: (emotion: CleReaction | null) => {
          reagir(n.fait, emotion)
        },
      })}
    />
  )
}
