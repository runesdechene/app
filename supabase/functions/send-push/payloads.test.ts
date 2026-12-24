import { assertEquals } from 'https://deno.land/std@0.224.0/assert/mod.ts'
import { categoryOf } from './categories.ts'
import { formatPayload } from './payloads.ts'

Deno.test('un mot sur un lieu ouvre la fiche du lieu', () => {
  const p = formatPayload('new_comment', { actorName: 'Luna', placeTitle: 'Château de Joux', placeId: 'p1' })
  assertEquals(p?.title, 'Luna a commenté Château de Joux')
  assertEquals(p?.url, '/accueil/lieu/p1')
})

Deno.test('sans nom ni lieu, des replis sobres', () => {
  const p = formatPayload('new_comment', {})
  assertEquals(p?.title, 'Quelqu’un a commenté un de tes lieux')
  assertEquals(p?.url, '/accueil')
})

Deno.test('une mention ouvre les Messages', () => {
  const p = formatPayload('mention', { actorName: 'Luna', extrait: 'On y va samedi ?' })
  assertEquals(p?.title, 'Luna t’a mentionné sur Runes de Chêne')
  assertEquals(p?.body, 'On y va samedi ?')
  assertEquals(p?.url, '/messages')
})

Deno.test('une réponse à mon message ouvre les Messages', () => {
  const p = formatPayload('reponse_message', { actorName: 'Luna', extrait: 'Je regarde' })
  assertEquals(p?.title, 'Luna t’a répondu sur Runes de Chêne')
  assertEquals(p?.url, '/messages')
})

Deno.test('un salut de message ouvre les Messages, un salut de visite le lieu', () => {
  assertEquals(formatPayload('salut', { evenement: 'message:42' })?.url, '/messages')
  assertEquals(formatPayload('salut', { evenement: 'visite:p1:u2', placeId: 'p1' })?.url, '/accueil/lieu/p1')
})

Deno.test('une demande pour une Compagnie ouvre sa page de gestion', () => {
  const p = formatPayload('demande_compagnie', { actorName: 'Rémy', compagnieId: 'f1', compagnieNom: 'Le Lys de Fer' })
  assertEquals(p?.title, 'Rémy demande à rejoindre Le Lys de Fer')
  assertEquals(p?.url, '/accueil/compagnie/f1/gerer')
})

Deno.test('une Nouveauté ouvre la page Nouveautés', () => {
  const p = formatPayload('mise_a_jour', { titre: 'Ton Passeport d’Explorateur' })
  assertEquals(p?.body, 'Ton Passeport d’Explorateur')
  assertEquals(p?.url, '/accueil/nouveautes')
})

Deno.test('les types de la V1 se taisent', () => {
  for (const type of ['daily_enigma_ready', 'expedition_message', 'place_taken_remote', 'announcement']) {
    assertEquals(categoryOf(type), 'silent')
    assertEquals(formatPayload(type, {}), null)
  }
  assertEquals(categoryOf('milestone_vues'), 'recap')
  assertEquals(categoryOf('mention'), 'important')
})

Deno.test('les notifications ajoutées le 08/10 (mig 464) partent, avec leur écran', () => {
  for (const type of ['visite', 'revendication_reprise', 'nouveau_membre', 'enigme_du_jour']) {
    assertEquals(categoryOf(type), 'important')
  }
  assertEquals(formatPayload('visite', { actorName: 'Kelpie', placeTitle: 'Montmajour', placeId: 'p1' })?.url, '/accueil/lieu/p1')
  assertEquals(formatPayload('revendication_reprise', { actorName: 'Kelpie', placeTitle: 'Montmajour', placeId: 'p1' })?.title, 'Kelpie a revendiqué Montmajour')
  assertEquals(formatPayload('nouveau_membre', { actorName: 'Kelpie', compagnieId: 'c1', compagnieNom: 'Les Arpenteurs' })?.url, '/accueil/compagnie/c1')
  assertEquals(formatPayload('enigme_du_jour', {})?.url, '/carte')
})

Deno.test('une réponse d’énigme acceptée part et ouvre « Les énigmes » (mig 473)', () => {
  assertEquals(categoryOf('enigme_acceptee'), 'important')
  const p = formatPayload('enigme_acceptee', { extrait: 'n° 287' })
  assertEquals(p?.title, 'Ta réponse est acceptée')
  assertEquals(p?.body, 'Énigme n° 287 : ton point t’est rendu.')
  assertEquals(p?.url, '/accueil/enigmes')
})

Deno.test('les mots et les cœurs sous une mise à jour (mig 478) partent vers « Nouveautés »', () => {
  const mot = formatPayload('mot_mise_a_jour', { actorName: 'Luna', titre: 'Remonte le temps', extrait: 'Génial, la frise !' })
  assertEquals(mot?.title, 'Luna a commenté « Remonte le temps »')
  assertEquals(mot?.body, 'Génial, la frise !')
  assertEquals(mot?.url, '/accueil/nouveautes')
  assertEquals(formatPayload('reponse_mise_a_jour', { actorName: 'Luna', titre: 'Remonte le temps' })?.title, 'Luna t’a répondu')
  assertEquals(formatPayload('reponse_mise_a_jour', { actorName: 'Luna', titre: 'Remonte le temps' })?.body, 'Sous « Remonte le temps ».')
  assertEquals(formatPayload('coeur_mot_mise_a_jour', { actorName: 'Luna', titre: 'Remonte le temps' })?.title, 'Luna a aimé ton mot')
  assertEquals(formatPayload('coeur_mise_a_jour', { actorName: 'Luna', titre: 'Remonte le temps' })?.title, 'Luna aime « Remonte le temps »')
  assertEquals(formatPayload('coeur_mise_a_jour', {})?.title, 'Quelqu’un aime une mise à jour')
  for (const type of ['mot_mise_a_jour', 'reponse_mise_a_jour', 'coeur_mot_mise_a_jour', 'coeur_mise_a_jour']) {
    assertEquals(categoryOf(type), 'important')
    assertEquals(formatPayload(type, {})?.url, '/accueil/nouveautes')
  }
})

Deno.test('une réaction au camp ouvre le Campement (630, 675)', () => {
  assertEquals(formatPayload('salut', { evenement: 'recit:r1', actorName: 'Luna' })?.title, 'Luna a réagi à ton récit')
  assertEquals(formatPayload('salut', { evenement: 'voeu:v1' })?.url, '/campement')
  assertEquals(formatPayload('mot_quete', { extrait: 'Le Vercors' })?.url, '/campement')
})
