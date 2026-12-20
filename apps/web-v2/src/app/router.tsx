/**
 * QUOI     — toutes les adresses de la V2.
 * POURQUOI — tout état navigable est une URL (spec socle §4bis). Premier segment = l'onglet ;
 *            ce qui suit = un détail ouvert par-dessus (ex. /carte/explorateur/<id>), ou une
 *            feuille (/carte/ajouter).
 *            /<onglet>/fragment/<id> : le récit d'un Fragment, ouvert depuis la carte.
 *            /bienvenue : la vitrine, où l'on cherche sans compte ; /bienvenue/carte : la carte des
 *            visiteurs, positions floutées, et l'aperçu d'un lieu par-dessus (…/lieu/<id>) ; /bienvenue/<étape> : les écrans d'entrée. Tous hors de la garde d'accès.
 */
import { createBrowserRouter, Navigate, type RouteObject } from 'react-router'
import { Conditions } from '@/features/legal/components/Conditions'
import { Confidentialite } from '@/features/legal/components/Confidentialite'
import { Mentions } from '@/features/legal/components/Mentions'
import { Vitrine } from '@/features/vitrine/components/Vitrine'
import { DaPage } from './da/DaPage'
import { TabRoute } from './navigation/TabRoute'
import { RootLayout } from './RootLayout'
import { RouteChemins, RouteClassement } from './routes/accueil'
import {
  RouteAjouter,
  RouteAjouterLieu,
  RoutePoserPin,
  RouteFichePin,
  RouteCompleterPin,
  RouteNotifications,
  RouteNouveautes,
  RouteTitres,
  RouteEnigmes,
  RouteEnigmesCulture,
} from './routes/carte'
import { RouteCarnet, RouteLieu, RouteModifierLieu } from './routes/lieu'
import { RouteDecouverte, RoutePartager, RouteTousLesRecits } from './routes/campement'
import { RouteCompagnie, RouteFonder, RouteGerer } from './routes/compagnies'
import { RouteMurmure } from './routes/messages'
import {
  RouteApercuFragment,
  RouteApercuLieu,
  RouteCarteVisiteur,
  RouteOnboarding,
} from './routes/vitrine'
import { RouteFragment, RouteHistoireFragment } from './routes/fragments'
import { RouteScan, RouteScanFragment, RouteScanFragments } from './routes/scan'
import {
  RouteExplorateur,
  RouteModifier,
  RoutePasseport,
  RoutePasseportTerritoire,
  RoutePreferences,
} from './routes/compte'
import { Shell } from './shell/Shell'

export const routes: RouteObject[] = [
  // La vitrine et l'entrée : avant la garde d'accès, on y arrive sans compte.
  { path: '/bienvenue', Component: Vitrine },
  {
    path: '/bienvenue/carte',
    Component: RouteCarteVisiteur,
    children: [
      { path: 'lieu/:id', Component: RouteApercuLieu },
      { path: 'fragment/:id', Component: RouteApercuFragment },
    ],
  },
  { path: '/bienvenue/:etape', Component: RouteOnboarding },
  // Le scan : public lui aussi, un QR du stand y mène sans compte (spec 2026-10-09-v2-scan).
  // Les textes légaux, publics (11/10).
  { path: '/legal/mentions', Component: Mentions },
  { path: '/legal/confidentialite', Component: Confidentialite },
  { path: '/legal/conditions', Component: Conditions },
  { path: '/scan', Component: RouteScan },
  { path: '/scan/fragments', Component: RouteScanFragments },
  { path: '/scan/fragment/:id', Component: RouteScanFragment },
  {
    path: '/',
    Component: RootLayout,
    children: [
      { path: 'da', Component: DaPage },
      {
        Component: Shell,
        children: [
          { index: true, element: <Navigate to="/accueil" replace /> },
          {
            path: ':tab',
            Component: TabRoute,
            children: [
              { index: true, element: null },
              { path: 'ajouter', Component: RouteAjouter },
              { path: 'ajouter/lieu/:etape', Component: RouteAjouterLieu },
              { path: 'ajouter/pin', Component: RoutePoserPin },
              { path: 'ajouter/pin/:id', Component: RouteFichePin },
              { path: 'ajouter/pin/:id/completer', Component: RouteCompleterPin },
              { path: 'notifications', Component: RouteNotifications },
              { path: 'nouveautes', Component: RouteNouveautes },
              { path: 'titres', Component: RouteTitres },
              { path: 'enigmes', Component: RouteEnigmes },
              { path: 'enigmes/:culture', Component: RouteEnigmesCulture },
              { path: 'lieu/:id', Component: RouteLieu },
              { path: 'lieu/:id/modifier', Component: RouteModifierLieu },
              { path: 'lieu/:id/carnet', Component: RouteCarnet },
              { path: 'fragment/:id', Component: RouteFragment },
              { path: 'fragment/:id/histoire', Component: RouteHistoireFragment },
              { path: 'explorateur/:id', Component: RouteExplorateur },
              { path: 'explorateur/:id/modifier', Component: RouteModifier },
              { path: 'explorateur/:id/passeport', Component: RoutePasseport },
              {
                path: 'explorateur/:id/passeport/:territoire',
                Component: RoutePasseportTerritoire,
              },
              { path: 'preferences', Component: RoutePreferences },
              { path: 'murmures/:id', Component: RouteMurmure },
              { path: 'compagnie/fonder', Component: RouteFonder },
              { path: 'compagnie/:id', Component: RouteCompagnie },
              { path: 'compagnie/:id/gerer', Component: RouteGerer },
              { path: 'classement', Component: RouteClassement },
              { path: 'chemins', Component: RouteChemins },
              { path: 'decouverte', Component: RouteDecouverte },
              { path: 'partager', Component: RoutePartager },
              { path: 'recits', Component: RouteTousLesRecits },
            ],
          },
          { path: '*', element: <Navigate to="/accueil" replace /> },
        ],
      },
    ],
  },
]

export const router = createBrowserRouter(routes)
