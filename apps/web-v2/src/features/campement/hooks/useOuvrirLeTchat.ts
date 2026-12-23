/**
 * QUOI     — ouvrir le Registre (avec, au besoin, une mention déjà posée) ou les Murmures de quelqu'un,
 *            depuis le camp.
 * POURQUOI — un seul Registre au téléphone, celui de l'onglet Messages (Uriel, 22/12 : l'ancien tchat
 *            du camp, qui glissait depuis la droite avec sa bande de bulles, est retiré). Sur ordinateur,
 *            le tchat vit à côté du camp et se lit dans l'adresse (`?tchat`).
 */
import { useNavigate, useSearchParams } from 'react-router'
import { useSurOrdinateur } from '@/shared/hooks/useSurOrdinateur'

export const REGISTRE = 'registre'

export function useOuvrirLeTchat() {
  const navigate = useNavigate()
  const [, setAdresse] = useSearchParams()
  const surOrdinateur = useSurOrdinateur()
  return (sur: string, mention?: string) => {
    const mot = mention ? { mention } : {}
    if (surOrdinateur) setAdresse({ tchat: sur, ...mot })
    else if (sur === REGISTRE)
      void navigate({ pathname: '/messages', search: new URLSearchParams(mot).toString() })
    else void navigate(`/messages/murmures/${sur}`)
  }
}
