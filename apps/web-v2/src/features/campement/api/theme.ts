/**
 * QUOI     — le thème du Campement, choisi dans le Hub (app_settings, clé campement_theme) : « hiver » ou aucun.
 * POURQUOI — l'équipe habille le camp selon la saison (Uriel, 21/12). Une lecture qui échoue, ou une valeur
 *            inconnue, rend le camp ordinaire : un thème ne doit jamais casser l'écran.
 */
import { supabase } from '@/shared/supabase/client'

export type Theme = 'aucun' | 'hiver'

export async function lireTheme(): Promise<Theme> {
  const { data, error } = await supabase
    .from('app_settings')
    .select('value')
    .eq('key', 'campement_theme')
    .maybeSingle()
  return !error && data?.value === 'hiver' ? 'hiver' : 'aucun'
}
