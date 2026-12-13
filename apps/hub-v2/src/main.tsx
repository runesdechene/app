/**
 * QUOI     — point d'entrée du Hub V2 : la DA partagée, le cache de données, Écho branché, le routeur.
 */
import '@runes/da/polices'
import '@runes/da/tokens.css'
import '@runes/da/global.css'
import './fond.css'
import { brancherEcho } from '@runesdechene/echo'
import { QueryClientProvider } from '@tanstack/react-query'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider } from 'react-router/dom'
import { queryClient } from './app/queryClient'
import { router } from './app/router'
import { REGLAGE } from './echo.reglage'
import { supabase } from './shared/supabase/client'

// Avant le premier rendu : les écrans d'Écho lisent le réglage de Runes de Chêne et le client du Hub.
brancherEcho({ reglage: REGLAGE, supabase })

const root = document.getElementById('root')
if (!root) throw new Error('#root absent de index.html')

createRoot(root).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  </StrictMode>,
)
